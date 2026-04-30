import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/useAuth";
import { useTodoMutations, useTodosQuery } from "../hooks/useTodos";
import type { Filter } from "../types";
import TodoInput from "./TodoInput";
import TodoList from "./TodoList";
import FilterBar from "./FilterBar";

const THEME_KEY = "todo-app:theme";

function loadTheme(): "light" | "dark" {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function TodoApp() {
  const { user, logout } = useAuth();
  const { data: todos = [], isLoading, error } = useTodosQuery(!!user);
  const m = useTodoMutations();

  const [filter, setFilter] = useState<Filter>("all");
  const [theme, setTheme] = useState<"light" | "dark">(() => loadTheme());

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const filtered = useMemo(() => {
    switch (filter) {
      case "active":
        return todos.filter((t) => !t.completed);
      case "completed":
        return todos.filter((t) => t.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  const remaining = useMemo(() => todos.filter((t) => !t.completed).length, [todos]);
  const hasCompleted = useMemo(() => todos.some((t) => t.completed), [todos]);

  return (
    <div className="min-h-full bg-gradient-to-br from-indigo-50 via-white to-violet-100 px-4 py-10 transition-colors dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <div className="mx-auto w-full max-w-xl">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
              Todo
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Signed in as <span className="font-medium">{user?.email}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
            >
              {theme === "dark" ? "Light" : "Dark"}
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-500 dark:hover:text-rose-300"
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="overflow-hidden rounded-2xl border border-slate-200 bg-white/80 shadow-xl backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
          <div className="border-b border-slate-100 p-4 dark:border-slate-800">
            <TodoInput onAdd={(text) => m.create.mutate(text)} />
          </div>

          {isLoading && (
            <p className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Loading…
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="mx-4 my-4 rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"
            >
              {(error as Error).message}
            </p>
          )}

          {!isLoading && !error && (
            <TodoList
              todos={filtered}
              draggable={filter === "all"}
              onToggle={(id) => {
                const t = todos.find((x) => x.id === id);
                if (t) m.toggle.mutate({ id, completed: !t.completed });
              }}
              onDelete={(id) => m.remove.mutate(id)}
              onEdit={(id, text) => m.edit.mutate({ id, text })}
              onReorder={(ids) => m.reorder.mutate(ids)}
            />
          )}

          {todos.length > 0 && (
            <FilterBar
              filter={filter}
              setFilter={setFilter}
              remaining={remaining}
              hasCompleted={hasCompleted}
              onClearCompleted={() => m.clearCompleted.mutate()}
            />
          )}
        </main>

        <footer className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
          Drag the handle to reorder. Double-click a todo to edit. Reordering is
          available on the “All” filter.
        </footer>
      </div>
    </div>
  );
}
