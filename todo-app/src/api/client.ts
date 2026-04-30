import type { Todo } from "../types";

const TOKEN_KEY = "todo-app:token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message =
      (data && (data.error?.message || data.error)) || `Request failed (${res.status})`;
    throw new Error(typeof message === "string" ? message : "Request failed");
  }
  return data as T;
}

export interface AuthResponse {
  token: string;
  user: { id: string; email: string };
}

export const api = {
  register: (email: string, password: string) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  login: (email: string, password: string) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  listTodos: () => request<Todo[]>("/todos"),
  createTodo: (text: string) =>
    request<Todo>("/todos", { method: "POST", body: JSON.stringify({ text }) }),
  updateTodo: (id: string, data: Partial<Pick<Todo, "text" | "completed">>) =>
    request<Todo>(`/todos/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteTodo: (id: string) =>
    request<void>(`/todos/${id}`, { method: "DELETE" }),
  reorderTodos: (ids: string[]) =>
    request<void>("/todos/reorder", {
      method: "POST",
      body: JSON.stringify({ ids }),
    }),
  clearCompleted: () =>
    request<void>("/todos/clear-completed", { method: "POST" }),
};
