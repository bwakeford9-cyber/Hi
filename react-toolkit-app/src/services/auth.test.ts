import {
  AuthError,
  createInMemoryBackend,
  tokenStorage,
  userStorage,
  validateCredentials,
} from "./auth";

describe("validateCredentials", () => {
  it("accepts valid credentials", () => {
    expect(() => validateCredentials({ email: "a@b.com", password: "secret123" })).not.toThrow();
  });

  it.each([
    ["", "secret123", "INVALID_EMAIL"],
    ["not-an-email", "secret123", "INVALID_EMAIL"],
    ["a@b.com", "", "WEAK_PASSWORD"],
    ["a@b.com", "12345", "WEAK_PASSWORD"],
  ])("rejects (%s / %s) with code %s", (email, password, code) => {
    try {
      validateCredentials({ email, password });
      throw new Error("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(AuthError);
      expect((err as AuthError).code).toBe(code);
    }
  });
});

describe("in-memory auth backend", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("registers a new user, persists token + user, and returns safe profile", async () => {
    const backend = createInMemoryBackend();
    const u = await backend.register({
      email: "alice@example.com",
      password: "secret123",
      name: "Alice",
    });
    expect(u).toEqual({ id: "u-1", email: "alice@example.com", name: "Alice" });
    expect(tokenStorage.get()).toBe("token-u-1");
    expect(userStorage.get()).toEqual(u);
  });

  it("rejects duplicate registration", async () => {
    const backend = createInMemoryBackend();
    await backend.register({ email: "a@b.com", password: "secret123", name: "Al" });
    await expect(
      backend.register({ email: "a@b.com", password: "secret123", name: "Al" })
    ).rejects.toMatchObject({ code: "EMAIL_TAKEN" });
  });

  it("login: rejects unknown email", async () => {
    const backend = createInMemoryBackend();
    await expect(
      backend.login({ email: "nobody@x.com", password: "secret123" })
    ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
  });

  it("login: rejects wrong password", async () => {
    const backend = createInMemoryBackend([
      { id: "u-1", email: "a@b.com", name: "A", password: "secret123" },
    ]);
    await expect(
      backend.login({ email: "a@b.com", password: "wrong1" })
    ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
  });

  it("login: succeeds with valid credentials and writes storage", async () => {
    const backend = createInMemoryBackend([
      { id: "u-1", email: "a@b.com", name: "Al", password: "secret123" },
    ]);
    const u = await backend.login({ email: "a@b.com", password: "secret123" });
    expect(u).toEqual({ id: "u-1", email: "a@b.com", name: "Al" });
    expect(tokenStorage.get()).toBe("token-u-1");
  });

  it("logout clears storage", async () => {
    const backend = createInMemoryBackend([
      { id: "u-1", email: "a@b.com", name: "Al", password: "secret123" },
    ]);
    await backend.login({ email: "a@b.com", password: "secret123" });
    await backend.logout();
    expect(tokenStorage.get()).toBeNull();
    expect(userStorage.get()).toBeNull();
  });
});
