# Deployment Guide

End-to-end deploy instructions for every project. Configs are committed and tested locally; **no credentials are baked in.** Pick a path below.

## What ships in each project

| Project | Vercel | Render | Fly.io | Docker | GitHub Actions |
|---|:-:|:-:|:-:|:-:|:-:|
| `todo-app/` (frontend) | ✅ `vercel.json` | — | — | — | ✅ existing `ci.yml` |
| `todo-app/server/` (backend) | — | ✅ `render.yaml` | (template) | ✅ `Dockerfile` | (covered above) |
| `blog-api/` | — | ✅ `render.yaml` | ✅ `fly.toml` | ✅ `Dockerfile` | ✅ new `ci.yml` (matrix + docker build) |
| `ecommerce-app/` | ✅ `vercel.json` | — | — | — | ✅ new `ci.yml` |
| `react-toolkit-app/` | ✅ `vercel.json` | — | — | — | ✅ new `ci.yml` (lint+test+build+Cypress) |
| `social-db/` | not deployed (library) | — | — | — | ✅ new `ci.yml` (Prisma + tests) |
| `jquery-to-react/legacy/` | ✅ `vercel.json` (static) | — | — | — | ✅ shared with `modern/` |
| `jquery-to-react/modern/` | ✅ `vercel.json` | — | — | — | ✅ new `ci.yml` |

A root [`docker-compose.yml`](./docker-compose.yml) brings up **both backends** locally with persistent volumes.

---

## Prerequisites

- A **GitHub repo** for each project (or a monorepo — Vercel & Render both support `rootDir`).
- For frontend deploys: **[Vercel account](https://vercel.com)** (free hobby tier is enough).
- For backend deploys: pick one
  - **[Render](https://render.com)** — easiest; uses the `render.yaml` blueprint
  - **[Fly.io](https://fly.io)** — fast cold starts, edge regions; uses `fly.toml`
  - **Docker on any VPS** — `Dockerfile` + your favourite host
- For Postgres in production (recommended over the SQLite-on-disk default): **[Neon](https://neon.tech)** or **[Supabase](https://supabase.com)** free tier.

---

## 1 · Frontend deploys (Vercel)

### Manual (web UI) — same flow for all four frontends

1. Push the project (or its parent monorepo) to GitHub.
2. On Vercel, click **Add New → Project → Import** the repo.
3. If the project is in a sub-folder of a monorepo, set **Root Directory** accordingly:
   - `todo-app` → `todo-app`
   - `ecommerce-app` → `ecommerce-app`
   - `react-toolkit-app` → `react-toolkit-app`
   - `jquery-to-react/modern` → `jquery-to-react/modern`
4. Framework, build command, and output dir are read from each project's `vercel.json` — no manual config required.
5. **Set environment variables** (see project-specific table below).
6. Click **Deploy**. The first build is ~60–90 s.

### CLI alternative (per project)

```bash
npm i -g vercel
cd <project>
vercel               # link / first deploy (preview)
vercel --prod        # production deploy
```

### Env vars per frontend

| Project | Required | Optional |
|---|---|---|
| `todo-app/` | `VITE_API_URL` (or update the `vercel.json` rewrite) | `VITE_SENTRY_DSN` |
| `ecommerce-app/` | none — it's a static demo | — |
| `react-toolkit-app/` | `VITE_API_URL` (or update `vercel.json`) | — |
| `jquery-to-react/modern/` | none — static demo | — |
| `jquery-to-react/legacy/` | none — pure static HTML/CSS/JS | — |

> **Note on `vercel.json` rewrites.** Both `todo-app/vercel.json` and `react-toolkit-app/vercel.json` proxy `/api/*` to a placeholder `https://YOUR-API-DOMAIN.example.com`. **Replace this with your Render/Fly URL** before first deploy, or your frontend will fail every API call.

### Custom domain & HTTPS

Vercel issues TLS automatically. Add a domain in the project's **Settings → Domains** tab and follow the DNS prompt. No extra config in `vercel.json` is needed.

---

## 2 · Backend deploys

You have three production paths. Pick one.

### 2a · Render (easiest — uses `render.yaml`)

1. Push the repo to GitHub.
2. On Render: **New → Blueprint** → connect the repo → it picks up `render.yaml` automatically.
3. Render provisions:
   - The Docker service (auto-builds from the `Dockerfile`)
   - A 1 GB persistent disk mounted at `/data` (so SQLite survives redeploys)
   - A randomly-generated `JWT_SECRET`
4. After the first deploy, set **`CORS_ORIGIN`** to your Vercel domain in the Render dashboard.
5. Note the service URL (`https://<name>.onrender.com`) — paste it into the corresponding frontend's `vercel.json`.

Files used:
- `todo-app/server/render.yaml`
- `blog-api/render.yaml`

### 2b · Fly.io

```bash
brew install flyctl
fly auth login

# from inside blog-api/
fly launch --no-deploy           # accepts the existing fly.toml
fly volumes create blog_data --region iad --size 1
fly secrets set JWT_SECRET=$(openssl rand -hex 32)
fly deploy
```

For `todo-app/server/`, copy the `fly.toml` template from `blog-api/`, change `app` and the volume name, then run the same flow.

### 2c · Docker (any VPS, your laptop, Hetzner, EC2, etc.)

```bash
# Build
docker build -t blog-api:latest ./blog-api

# Run with a host-mounted volume so the DB survives container restarts
docker run -d \
  --name blog-api \
  -p 4001:4001 \
  -e JWT_SECRET=$(openssl rand -hex 32) \
  -v $PWD/blog-data:/data \
  blog-api:latest

# Health check
curl http://localhost:4001/api/health    # { "ok": true }
```

### Production database (Postgres)

The default SQLite is fine for a demo, **not for production traffic**. To swap:

1. Provision a Postgres on **Neon** (free tier) — it gives you a `DATABASE_URL` like `postgresql://user:pass@ep-xxx.neon.tech/db?sslmode=require`.
2. In `prisma/schema.prisma`, change:
   ```prisma
   datasource db {
     provider = "postgresql"   // was "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
3. Re-run `npx prisma migrate dev --name switch-to-postgres` locally to regenerate migrations for Postgres.
4. Set `DATABASE_URL` in Render/Fly/Docker to the Neon URL.
5. Remove the disk mount (no longer needed).

---

## 3 · Local one-command run (Docker Compose)

Bring up **both backends** with persistent volumes:

```bash
cd /Users/bailey
docker compose up --build
```

This exposes:
- Todo API → http://localhost:4000/api/health
- Blog API → http://localhost:4001/api/health

Frontends should still be run via `npm run dev` from each project (faster HMR, no need to rebuild Docker for code changes).

---

## 4 · CI/CD via GitHub Actions

Every project has a `.github/workflows/ci.yml`. They install, lint, test, and build on every push and PR. Highlights:

- **`blog-api`** — Node matrix (20 + 22), Prisma generate, Vitest + Supertest, then a `docker build` job (cached layers, no push).
- **`react-toolkit-app`** — lint, Jest, Webpack build, **then a Cypress job** that boots the dev server and runs E2E tests in headless Chrome.
- **`todo-app`** — already-existing CI, kept as-is (frontend lint/test/build + backend Prisma generate).
- **`social-db`**, **`ecommerce-app`**, **`jquery-to-react`** — lint + test + build with artifact uploads where applicable.

### Auto-deploy on green CI

Vercel and Render both watch the repo's main branch and auto-deploy on every push without needing CI. If you want CI to **gate** deploys (i.e. only deploy when tests pass), you have two options:

1. **Vercel "Ignored Build Step"** (Settings → Git):
   ```bash
   git diff HEAD~1 --quiet && exit 0 || exit 1
   ```
   Combined with a CI workflow that pushes a tag on success — Vercel deploys only tagged commits.
2. **Add a deploy job to CI** that calls the Vercel CLI with a token — e.g.
   ```yaml
   deploy:
     needs: test
     runs-on: ubuntu-latest
     steps:
       - uses: actions/checkout@v4
       - run: npm i -g vercel
       - run: vercel deploy --prod --token=${{ secrets.VERCEL_TOKEN }}
   ```
   You'd need to add `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` to GitHub secrets.

For Render/Fly, replace the last command with `curl` to their deploy-hook URL or `fly deploy --auth=${{ secrets.FLY_API_TOKEN }}`.

---

## 5 · Env-var checklist (copy-paste)

```bash
# todo-app frontend (Vercel)
VITE_API_URL=https://todo-app-api.onrender.com   # whatever your backend is
VITE_SENTRY_DSN=                                  # optional

# todo-app/server (Render or Fly or Docker)
NODE_ENV=production
PORT=4000
DATABASE_URL=file:/data/prod.db                   # or postgres://...
JWT_SECRET=<openssl rand -hex 32>
CORS_ORIGIN=https://your-frontend.vercel.app

# blog-api (Render or Fly or Docker)
NODE_ENV=production
PORT=4001
DATABASE_URL=file:/data/prod.db                   # or postgres://...
JWT_SECRET=<openssl rand -hex 32>

# react-toolkit-app (Vercel)
VITE_API_URL=https://blog-api.onrender.com        # if you wire it to blog-api

# ecommerce-app, jquery-to-react/* — none required
```

---

## 6 · Honest caveats

- **No live deploys were executed.** I cannot create accounts or push to GitHub on your behalf without credentials. Configs are tested locally (`docker compose config`, `npm run build`, `npm test`) but not against the live providers.
- **`render.yaml` and `fly.toml` reserve service names** (`todo-app-api`, `blog-api`) that may already be taken on those platforms. If so, edit the `name`/`app` field before deploying.
- **The free tiers spin down on idle.** Render free services sleep after 15 min of inactivity (~30 s cold start). Fly.io free machines auto-stop similarly. For always-on, upgrade to ~$7/mo.
- **SQLite on a Render disk** is fine for low traffic and easy to test, but you cannot horizontally scale. Switch to Postgres before any real launch.
- **The Vercel rewrites in `todo-app/vercel.json` and `react-toolkit-app/vercel.json` point at `YOUR-API-DOMAIN.example.com`.** First-deploy users **must** edit this — it's intentional, so a misconfigured deploy fails loudly rather than silently 404'ing all API calls.

---

## 7 · Recommended deploy order

For the full todo-app stack (the most complete project):

1. Provision Neon Postgres (or skip and use SQLite-on-disk for demos)
2. Push repo to GitHub
3. Deploy backend on Render (free tier) — note the URL
4. Edit `todo-app/vercel.json` rewrite target → that URL
5. Deploy frontend on Vercel — note the URL
6. Set `CORS_ORIGIN` on Render → the Vercel URL
7. Set `VITE_API_URL` on Vercel → the Render URL (only if you removed the rewrite)
8. Visit the Vercel URL, register an account, add a todo. Done.
