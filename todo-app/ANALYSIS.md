# Architecture & Implementation Notes

This document covers four list items at once for the todo app:

1. Explain the architecture & main components
2. Explain how state management works
3. Walk through how authentication is implemented
4. Suggest modern alternatives to patterns in this codebase

---

## 1. Architecture overview

```
todo-app/
├── src/                              # React + TS + Tailwind frontend (Vite)
│   ├── api/client.ts                 # Typed fetch wrapper, JWT injection
│   ├── auth/
│   │   ├── AuthContext.tsx           # React Context + provider
│   │   └── useAuth.ts                # Hook (split from context for fast-refresh)
│   ├── components/
│   │   ├── AuthForm.tsx              # Login / register UI
│   │   ├── TodoApp.tsx               # Authenticated shell
│   │   ├── TodoInput.tsx             # Add form
│   │   ├── TodoList.tsx              # @dnd-kit DnD list
│   │   ├── SortableTodoItem.tsx      # Drag handle wrapper
│   │   ├── TodoItem.tsx              # Toggle / edit / delete
│   │   └── FilterBar.tsx             # All / Active / Completed
│   ├── hooks/useTodos.ts             # React Query queries + mutations
│   ├── monitoring/sentry.ts          # Sentry init (gated by env var)
│   ├── App.tsx                       # Providers + routing
│   ├── main.tsx                      # Entry
│   └── types.ts
├── server/                           # Node + Express backend
│   ├── prisma/schema.prisma          # SQLite schema (User, Todo)
│   └── src/
│       ├── index.js                  # App bootstrap
│       ├── auth.js                   # JWT sign/verify, requireAuth middleware
│       ├── db.js                     # PrismaClient singleton
│       └── routes/
│           ├── auth.js               # /register /login (bcrypt + JWT)
│           └── todos.js              # CRUD + reorder + clear-completed
├── .github/workflows/ci.yml          # Lint, test, build on push/PR
├── vercel.json                       # Static deploy + API rewrite
└── vitest.config.ts
```

The frontend is a single-page Vite + React + TypeScript app styled with Tailwind CSS v3. The backend is a small Express server backed by Prisma + SQLite. Frontend talks to backend via a `/api` proxy in dev (`vite.config.ts`) and via a Vercel rewrite in production.

## 2. State management

State is split across **three concerns**, each handled by the right tool — *not* a single global store:

| Concern | Owner | Rationale |
|---|---|---|
| Server state (todos) | **React Query** (`@tanstack/react-query`) | Cache + invalidation + optimistic updates without writing reducers |
| Auth/session | **React Context** (`AuthContext`) | Tiny, app-wide, infrequent updates, no derived state |
| Local UI (filter, theme, edit-mode) | **`useState` in components** | Ephemeral, doesn't need to escape the component |

Optimistic updates are implemented in `useTodos.ts` for `toggle`, `remove`, and `reorder` via React Query's `onMutate` / rollback pattern. The list never has to wait for a network round-trip to feel responsive.

## 3. Authentication walkthrough

**Registration / login (server: `server/src/routes/auth.js`)**
1. Body validated with `zod` (`email` is RFC-compliant, `password` ≥ 6 chars).
2. On `register`: `bcrypt.hash(password, 10)` then `prisma.user.create`.
3. On `login`: `bcrypt.compare`, sign a JWT with payload `{ sub: userId, email }`, expiry 7 days.
4. JWT secret comes from `process.env.JWT_SECRET` (`.env` → never commit; `.env.example` documents what's needed).

**Token transport (frontend: `src/api/client.ts`)**
- Token persisted in `localStorage` under `todo-app:token`.
- Every `fetch` call attaches `Authorization: Bearer <token>` automatically.
- 401 responses surface as thrown `Error` objects with the server message.

**Authorisation (server: `auth.js → requireAuth`)**
- Express middleware applied to the entire `/api/todos` router.
- Verifies JWT, attaches `req.user = { sub, email }`.
- Each todo handler additionally checks `existing.userId === req.user.sub` before returning/mutating, preventing horizontal privilege escalation.

**React side (`AuthContext` / `useAuth`)**
- `AuthProvider` exposes `user`, `loading`, `login`, `register`, `logout`.
- `App.tsx` renders `<AuthForm />` if no user, `<TodoApp />` otherwise — no router needed for two-screen apps.
- `logout` clears both the token and the cached user.

## 4. Modern alternatives to patterns used here

| Used here | Modern alternative | Why you'd switch |
|---|---|---|
| `localStorage` for JWT | **HTTP-only secure cookies + CSRF token** | Eliminates XSS token theft. Requires backend change + same-site setup. |
| Plain JWT auth | **Auth.js / Clerk / Supabase Auth** | Email verification, OAuth, password reset for free; tradeoff is vendor coupling. |
| React Context for auth | **Zustand** with a single store | Better selector ergonomics + devtools if state grows. For 5 keys, Context is fine. |
| Hand-rolled fetch wrapper | **`ky` / `ofetch`** or **tRPC** | tRPC removes the entire `client.ts` layer + gives end-to-end TS types from the server. |
| Express + Prisma + SQLite | **Hono + Drizzle on Cloudflare Workers / Bun** | Edge deploy, ms cold-starts. SQLite → Turso for distributed read replicas. |
| `useState` for theme | **`prefers-color-scheme` + CSS-only** via `:root.dark { … }` | Already done; keeping the toggle is fine. |
| Sentry init in `main.tsx` | **OpenTelemetry → vendor of choice** | If you want to standardise tracing across services. |
| Husky + lint-staged | **`@biomejs/biome` + `lefthook`** | Single tool replaces ESLint + Prettier; lefthook is faster than husky. |

None of these are *necessary* — the current stack is a sensible 2026 default. Use this list as a "when to upgrade" reference rather than a TODO.
