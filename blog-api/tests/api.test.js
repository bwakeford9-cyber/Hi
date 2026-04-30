import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { unlinkSync, existsSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, "..", "prisma", "test.db");

process.env.DATABASE_URL = `file:./test.db`;
process.env.JWT_SECRET = "test-secret";

let app;

beforeAll(async () => {
  if (existsSync(dbPath)) unlinkSync(dbPath);
  execSync("npx prisma migrate deploy", {
    cwd: join(__dirname, ".."),
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
    stdio: "ignore",
  });
  const mod = await import("../src/app.js");
  app = mod.createApp();
});

afterAll(async () => {
  const { prisma } = await import("../src/db.js");
  await prisma.$disconnect();
});

const ts = Date.now();
const userA = {
  email: `a${ts}@example.com`,
  username: `alice${ts}`,
  password: "secret123",
};
const userB = {
  email: `b${ts}@example.com`,
  username: `bob${ts}`,
  password: "secret123",
};

let tokenA, tokenB, userIdA, postId;

describe("Health", () => {
  it("GET /api/health", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});

describe("Auth", () => {
  it("registers user A", async () => {
    const res = await request(app).post("/api/auth/register").send(userA);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    tokenA = res.body.token;
    userIdA = res.body.user.id;
  });

  it("rejects duplicate email", async () => {
    const res = await request(app).post("/api/auth/register").send(userA);
    expect(res.status).toBe(409);
  });

  it("rejects invalid login", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: userA.email, password: "wrong" });
    expect(res.status).toBe(401);
  });

  it("registers user B for ownership tests", async () => {
    const res = await request(app).post("/api/auth/register").send(userB);
    expect(res.status).toBe(201);
    tokenB = res.body.token;
  });
});

describe("Posts CRUD", () => {
  it("requires auth to create", async () => {
    const res = await request(app).post("/api/posts").send({ title: "x", content: "y" });
    expect(res.status).toBe(401);
  });

  it("creates a post (auth)", async () => {
    const res = await request(app)
      .post("/api/posts")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Hello", content: "World" });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Hello");
    postId = res.body.id;
  });

  it("lists published posts with pagination shape", async () => {
    const res = await request(app).get("/api/posts");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body).toHaveProperty("nextCursor");
  });

  it("fetches a single post with comments array", async () => {
    const res = await request(app).get(`/api/posts/${postId}`);
    expect(res.status).toBe(200);
    expect(res.body.author.username).toBe(userA.username);
    expect(Array.isArray(res.body.comments)).toBe(true);
  });

  it("forbids non-owner edit", async () => {
    const res = await request(app)
      .patch(`/api/posts/${postId}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ title: "hacked" });
    expect(res.status).toBe(403);
  });

  it("allows owner edit", async () => {
    const res = await request(app)
      .patch(`/api/posts/${postId}`)
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Hello (edited)" });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Hello (edited)");
  });
});

describe("Comments", () => {
  let commentId;
  it("creates a comment as user B", async () => {
    const res = await request(app)
      .post(`/api/posts/${postId}/comments`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ body: "Nice post" });
    expect(res.status).toBe(201);
    commentId = res.body.id;
  });

  it("forbids deleting someone else's comment", async () => {
    const res = await request(app)
      .delete(`/api/posts/${postId}/comments/${commentId}`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(res.status).toBe(403);
  });

  it("allows owner to delete their comment", async () => {
    const res = await request(app)
      .delete(`/api/posts/${postId}/comments/${commentId}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(res.status).toBe(204);
  });
});

describe("User profile", () => {
  it("reads public user info", async () => {
    const res = await request(app).get(`/api/users/${userIdA}`);
    expect(res.status).toBe(200);
    expect(res.body.username).toBe(userA.username);
    expect(res.body._count.posts).toBeGreaterThanOrEqual(1);
  });

  it("updates own profile", async () => {
    const res = await request(app)
      .patch("/api/users/me/profile")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ bio: "Hello!" });
    expect(res.status).toBe(200);
    expect(res.body.bio).toBe("Hello!");
  });
});
