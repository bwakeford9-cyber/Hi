import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { unlinkSync, existsSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, "..", "prisma", "test.db");
process.env.DATABASE_URL = "file:./test.db";

let q, prisma;
let alice, bob, carol, dave;

beforeAll(async () => {
  if (existsSync(dbPath)) unlinkSync(dbPath);
  execSync("npx prisma migrate deploy", {
    cwd: join(__dirname, ".."),
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
    stdio: "ignore",
  });
  q = await import("../src/queries.js");
  ({ prisma } = await import("../src/db.js"));

  alice = await q.createUser({ username: "alice", displayName: "Alice" });
  bob = await q.createUser({ username: "bob", displayName: "Bob" });
  carol = await q.createUser({ username: "carol", displayName: "Carol" });
  dave = await q.createUser({ username: "dave", displayName: "Dave" });

  // Alice follows Bob and Carol; nobody follows Dave from Alice's POV.
  await q.follow({ followerId: alice.id, followingId: bob.id });
  await q.follow({ followerId: alice.id, followingId: carol.id });

  // Seed posts with deterministic timestamps for stable ordering
  for (let i = 0; i < 7; i++) {
    await q.createPost({ authorId: bob.id, body: `bob-post-${i}` });
    await q.createPost({ authorId: carol.id, body: `carol-post-${i}` });
  }
  await q.createPost({ authorId: alice.id, body: "alice-self-post" });
  await q.createPost({ authorId: dave.id, body: "dave-not-followed" });
});

afterAll(async () => {
  await prisma?.$disconnect();
});

describe("user feed", () => {
  it("includes posts from followed users + self when includeSelf=true", async () => {
    const { items, nextCursor } = await q.getUserFeed(alice.id, { limit: 20 });
    const bodies = items.map((p) => p.body);
    expect(bodies).toContain("alice-self-post");
    expect(bodies.some((b) => b.startsWith("bob-post-"))).toBe(true);
    expect(bodies.some((b) => b.startsWith("carol-post-"))).toBe(true);
    expect(bodies).not.toContain("dave-not-followed");
    // 7 bob + 7 carol + 1 alice = 15 posts
    expect(items.length).toBeLessThanOrEqual(20);
    // No more pages because total ≤ 20
    expect(nextCursor).toBeNull();
  });

  it("excludes self when includeSelf=false", async () => {
    const { items } = await q.getUserFeed(alice.id, {
      limit: 20,
      includeSelf: false,
    });
    expect(items.find((p) => p.body === "alice-self-post")).toBeUndefined();
  });

  it("paginates with cursor", async () => {
    const first = await q.getUserFeed(alice.id, { limit: 5 });
    expect(first.items).toHaveLength(5);
    expect(first.nextCursor).toBeTruthy();

    const second = await q.getUserFeed(alice.id, {
      limit: 5,
      cursor: first.nextCursor,
    });
    expect(second.items).toHaveLength(5);
    // No overlap between pages
    const firstIds = new Set(first.items.map((p) => p.id));
    expect(second.items.every((p) => !firstIds.has(p.id))).toBe(true);
  });

  it("filters with search", async () => {
    const { items } = await q.getUserFeed(alice.id, { search: "carol-post-3" });
    expect(items).toHaveLength(1);
    expect(items[0].body).toBe("carol-post-3");
  });

  it("returns empty when user follows nobody and includeSelf=false", async () => {
    const { items } = await q.getUserFeed(dave.id, { includeSelf: false });
    expect(items).toEqual([]);
  });
});

describe("explore feed", () => {
  it("returns all most-recent posts including non-followed users", async () => {
    const { items } = await q.getExploreFeed({ limit: 50 });
    expect(items.find((p) => p.body === "dave-not-followed")).toBeTruthy();
  });
});

describe("likes / follows are idempotent", () => {
  it("re-liking returns null instead of throwing", async () => {
    const post = await q.getExploreFeed({ limit: 1 });
    const postId = post.items[0].id;
    const first = await q.likePost({ userId: bob.id, postId });
    const second = await q.likePost({ userId: bob.id, postId });
    expect(first).not.toBeNull();
    expect(second).toBeNull();
  });

  it("self-follow throws", async () => {
    await expect(q.follow({ followerId: alice.id, followingId: alice.id })).rejects.toThrow();
  });
});
