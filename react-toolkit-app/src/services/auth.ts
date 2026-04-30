/**
 * Auth service — pure functions kept separate from React so they can be
 * unit-tested without rendering. The `useAuth` hook in src/hooks adapts
 * these to React state/effects.
 */

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export class AuthError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = "AuthError";
  }
}

export interface AuthBackend {
  login(creds: AuthCredentials): Promise<AuthUser>;
  register(creds: AuthCredentials & { name: string }): Promise<AuthUser>;
  logout(): Promise<void>;
}

const TOKEN_KEY = "rta:token";
const USER_KEY = "rta:user";

export const tokenStorage = {
  get: (): string | null => {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set: (t: string | null) => {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch { /* storage disabled */ }
  },
};

export const userStorage = {
  get: (): AuthUser | null => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  },
  set: (u: AuthUser | null) => {
    try {
      if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
      else localStorage.removeItem(USER_KEY);
    } catch { /* ignore */ }
  },
};

export function validateCredentials({ email, password }: AuthCredentials): void {
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new AuthError("Please enter a valid email address.", "INVALID_EMAIL");
  }
  if (!password || password.length < 6) {
    throw new AuthError("Password must be at least 6 characters.", "WEAK_PASSWORD");
  }
}

/**
 * In-memory backend used by tests and dev demo. Replace with real fetch in prod.
 */
export function createInMemoryBackend(initial: Array<AuthUser & { password: string }> = []): AuthBackend {
  const users = new Map<string, AuthUser & { password: string }>();
  for (const u of initial) users.set(u.email, u);

  return {
    async login({ email, password }) {
      validateCredentials({ email, password });
      const u = users.get(email);
      if (!u || u.password !== password) {
        throw new AuthError("Invalid email or password.", "INVALID_CREDENTIALS");
      }
      tokenStorage.set(`token-${u.id}`);
      const safe: AuthUser = { id: u.id, email: u.email, name: u.name };
      userStorage.set(safe);
      return safe;
    },
    async register({ email, password, name }) {
      validateCredentials({ email, password });
      if (!name || name.trim().length < 2) {
        throw new AuthError("Name must be at least 2 characters.", "INVALID_NAME");
      }
      if (users.has(email)) {
        throw new AuthError("Email already registered.", "EMAIL_TAKEN");
      }
      const u = { id: `u-${users.size + 1}`, email, name: name.trim(), password };
      users.set(email, u);
      tokenStorage.set(`token-${u.id}`);
      const safe: AuthUser = { id: u.id, email: u.email, name: u.name };
      userStorage.set(safe);
      return safe;
    },
    async logout() {
      tokenStorage.set(null);
      userStorage.set(null);
    },
  };
}
