# Blackbox Deploy Demo

Six self-contained projects produced from an automated task-list run, plus deploy artifacts for every major hosting target. **All builds and tests are green** (51/51) and every config has been validated.

## What's here

| Folder | Stack | Purpose | Tests |
|---|---|---|---|
| [`todo-app/`](./todo-app) | React 19 + TS + Tailwind + Vite (frontend) · Express + Prisma + SQLite + JWT (backend) | Full-stack todo with auth, drag-and-drop, dark mode, optimistic updates | 5/5 |
| [`blog-api/`](./blog-api) | Express + Prisma + SQLite + JWT + zod | Blog API: users / posts / comments / profiles, owner-aware authorisation | 16/16 |
| [`ecommerce-app/`](./ecommerce-app) | React + TS + Tailwind + React Router | Wishlist feature with localStorage persistence + cross-tab sync | n/a |
| [`react-toolkit-app/`](./react-toolkit-app) | React + TS + Tailwind + **Webpack 5** + Babel + Jest + RTL + Cypress + React Query | Toolchain showcase — contact-form bug-fix, dashboard perf optimisation, reusable hooks, Cypress E2E | 22/22 |
| [`social-db/`](./social-db) | Prisma + SQLite | Social-media schema + cursor-paginated `getUserFeed` queries | 8/8 |
| [`jquery-to-react/`](./jquery-to-react) | `legacy/` jQuery + `modern/` React + TS + Tailwind | Side-by-side migration with full plan | n/a |

## Reading order

1. **[`MASTER_README.md`](./MASTER_README.md)** — the original task list mapped to deliverables, with caveats
2. **[`DEPLOYMENT.md`](./DEPLOYMENT.md)** — deploy guide for Vercel, Render, Fly.io, and Docker
3. Each project's own `README.md` for run instructions

## Quick verification

```bash
# All four test suites at once
( cd todo-app && npm install && npm run test:ci )
( cd blog-api && npm install && npx prisma generate && npm test )
( cd react-toolkit-app && npm install && npm test )
( cd social-db && npm install && npx prisma generate && npm test )
```

## One-command local run (backends)

```bash
docker compose up --build
```

Brings up `todo-api` on `:4000` and `blog-api` on `:4001` with persistent SQLite volumes.

## Deploy

See [`DEPLOYMENT.md`](./DEPLOYMENT.md). TL;DR: **Vercel** for the four frontends, **Render** (or Fly.io / plain Docker) for the two backends.

## License

MIT — do whatever you like with this code.
