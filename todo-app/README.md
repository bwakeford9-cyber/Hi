# Todo App — Full Stack

React + TypeScript + Tailwind frontend, Express + Prisma (SQLite) backend with JWT auth, drag-and-drop reordering, optimistic updates via React Query, dark mode, tests, and CI.

## Quick start

```bash
# 1. Backend
cd server
npm install
npx prisma migrate dev --name init   # creates SQLite DB + tables
npm run dev                          # http://localhost:4000

# 2. Frontend (in another terminal, from repo root)
npm install
npm run dev                          # http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://localhost:4000` (see `vite.config.ts`).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start frontend on :5173 |
| `npm run build` | TypeScript check + production bundle in `dist/` |
| `npm run lint` | ESLint on `.ts/.tsx` |
| `npm test` | Run Vitest in watch mode |
| `npm run test:ci` | Run Vitest once (used in CI) |
| `npm run format` | Prettier write |
| `npm run format:check` | Prettier check |

## Features

- Email + password auth (bcrypt + JWT, per-user data isolation)
- Add / toggle / edit / delete todos (REST + optimistic UI)
- **Drag-and-drop reordering** (`@dnd-kit/core`, persists to backend)
- Filter All / Active / Completed
- Clear completed
- Dark mode toggle (persisted; respects `prefers-color-scheme`)
- Responsive design
- Optional **Sentry** error/perf monitoring (set `VITE_SENTRY_DSN`)

## Deployment

- `vercel.json` — static frontend deploy. Update the API rewrite target before going live.
- `.github/workflows/ci.yml` — install, lint, test, build on every push/PR.
- Backend can be deployed to any Node host (Render, Fly.io, Railway). Set `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `PORT`. Swap SQLite → Postgres in `prisma/schema.prisma` for production.

See [`ANALYSIS.md`](./ANALYSIS.md) for architecture, state-management, auth, and modern-alternative notes.
