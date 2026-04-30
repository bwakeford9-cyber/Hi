export type Filter = "all" | "active" | "completed";

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  position: number;
  createdAt: string;
  userId?: string;
}

export interface AuthUser {
  id: string;
  email: string;
}
