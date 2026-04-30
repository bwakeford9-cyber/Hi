import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  type AuthBackend,
  type AuthUser,
  createInMemoryBackend,
  userStorage,
  tokenStorage,
} from "../services/auth";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

// eslint-disable-next-line react-refresh/only-export-components
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface ProviderProps {
  children: ReactNode;
  backend?: AuthBackend;
}

export function AuthProvider({ children, backend }: ProviderProps) {
  const realBackend = useMemo(
    () =>
      backend ??
      createInMemoryBackend([
        { id: "demo-1", email: "demo@example.com", name: "Demo User", password: "demo123" },
      ]),
    [backend]
  );

  const [user, setUser] = useState<AuthUser | null>(() =>
    tokenStorage.get() ? userStorage.get() : null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => userStorage.set(user), [user]);

  const wrap = useCallback(
    async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
      setLoading(true);
      setError(null);
      try {
        return await fn();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const u = await wrap(() => realBackend.login({ email, password }));
      if (u) setUser(u);
    },
    [realBackend, wrap]
  );

  const register = useCallback(
    async (email: string, password: string, name: string) => {
      const u = await wrap(() => realBackend.register({ email, password, name }));
      if (u) setUser(u);
    },
    [realBackend, wrap]
  );

  const logout = useCallback(async () => {
    await realBackend.logout();
    setUser(null);
  }, [realBackend]);

  const value = useMemo(
    () => ({ user, loading, error, login, register, logout }),
    [user, loading, error, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

/** Convenience guards */
export function useRequireAuth() {
  const { user } = useAuth();
  return user;
}
