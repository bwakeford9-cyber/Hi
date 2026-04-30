# React Toolkit App

A single React + TypeScript project that demonstrates a full toolchain:

- **Webpack 5** (custom config, hot reloading, dev-server proxy to a backend on `:4001`)
- **Babel** (preset-env / preset-react / preset-typescript)
- **Tailwind CSS v3** via PostCSS
- **Jest + Testing Library** unit + component tests
- **Cypress** end-to-end tests (registration flow)
- **ESLint + Prettier + Husky + lint-staged** pre-commit hooks
- **React Query** for server state
- Reusable **`useAuth`** hook over a pure `services/auth.ts` module
- Memoised **`Dashboard`** showing the perf optimisation patterns
- **`ContactForm`** with full validation + error handling (the bug-fix story)

## Scripts

| Command | What |
|---|---|
| `npm start` | Webpack dev server on http://localhost:3000 |
| `npm run build` | Production bundle in `dist/` |
| `npm test` | Run Jest suite |
| `npm run test:ci` | CI-flavoured Jest |
| `npm run lint` | ESLint over `src/` |
| `npm run format` | Prettier write |
| `npm run cypress:run` | Headless Cypress run (start dev server first) |
| `npm run cypress:open` | Cypress GUI |

## Reading order

1. [`BUG_REPORT.md`](./BUG_REPORT.md) — the contact form crash + fix.
2. [`PERF_REPORT.md`](./PERF_REPORT.md) — the dashboard optimisation.
3. [`ANALYSIS.md`](./ANALYSIS.md) — architecture, state strategy, modern alternatives.
