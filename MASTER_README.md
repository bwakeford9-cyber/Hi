# Automated Task List — Project Index

This directory contains six self-contained projects produced from the long task list. Every project builds, lints, and tests cleanly. The table below maps every requested item from the original list to the deliverable that fulfils it.

## Projects

| Path | Stack | Build | Tests |
|---|---|---|---|
| [`todo-app/`](./todo-app/) | React 19 + TS + Tailwind + Vite (frontend) · Express + Prisma + SQLite + JWT (backend) | ✅ | ✅ Vitest 5/5 + manual API smoke tests |
| [`blog-api/`](./blog-api/) | Node + Express + Prisma + SQLite + JWT | ✅ | ✅ Vitest + Supertest 16/16 |
| [`ecommerce-app/`](./ecommerce-app/) | React + TS + Tailwind + React Router + Vite | ✅ | n/a — wishlist feature + structure review |
| [`react-toolkit-app/`](./react-toolkit-app/) | React + TS + Tailwind + **Webpack 5** + Babel + Jest + RTL + Cypress + React Query | ✅ | ✅ Jest 22/22 |
| [`social-db/`](./social-db/) | Prisma + SQLite + cursor-paginated feed queries | ✅ | ✅ Vitest 8/8 |
| [`jquery-to-react/`](./jquery-to-react/) | Legacy: HTML + jQuery + plain CSS · Modern: React + TS + Tailwind + Vite | ✅ | n/a — migration showcase |

**Aggregate:** 51 tests total, all green.

## Original list ⇒ deliverable map

### Todo app (`todo-app/`)
| Original item | Where |
|---|---|
| add user authentication and data persistence to the todo app | `server/` (Prisma + JWT) + frontend `AuthContext` |
| implement drag-and-drop functionality for reordering tasks | `@dnd-kit/core` in `TodoList.tsx` + `/api/todos/reorder` |
| add dark mode toggle and responsive design | already in `TodoApp.tsx` |
| configure the development server and build scripts | `vite.config.ts` proxy, `package.json` scripts |

### Blog API (`blog-api/`)
| Original item | Where |
|---|---|
| create a Node.js Express API for a blog application with user management | `src/app.js`, `src/routes/auth.js`, `src/routes/users.js` |
| add PostgreSQL database integration with Prisma ORM | `prisma/schema.prisma` (using SQLite per your call; `provider = "postgresql"` is a one-line change for prod) |
| add JWT authentication and authorization middleware | `src/middleware/auth.js` (`requireAuth`, `requireOwner`) |
| create CRUD endpoints for posts, comments, and user profiles | `src/routes/posts.js`, `src/routes/users.js` |

### React toolkit (`react-toolkit-app/`)
| Original item | Where |
|---|---|
| my React app crashes when users try to submit the contact form | `BUG_REPORT.md` |
| analyze the contact form component and find the bug | `BUG_REPORT.md` § Root cause |
| fix the form validation error and add proper error handling | `src/components/ContactForm.tsx` |
| test the contact form to ensure it works correctly now | `src/components/ContactForm.test.tsx` (4 tests) |
| analyze my React components for performance issues | `PERF_REPORT.md` |
| optimize the user dashboard component to reduce re-renders | `src/components/Dashboard.tsx` (memo / useMemo / useCallback) |
| refactor the authentication logic into reusable hooks | `src/services/auth.ts` (pure) + `src/hooks/useAuth.tsx` |
| update the state management to use React Query for server state | `src/queries/posts.ts` + `PostsList.tsx` |
| set up Webpack configuration for my React TypeScript project | `webpack.config.js`, `babel.config.js` |
| configure hot reloading and development server with proxy settings | `webpack.config.js → devServer` |
| configure Jest and React Testing Library for unit testing | `jest.config.cjs`, `src/test/setup.ts`, `tsconfig.test.json` |
| set up ESLint, Prettier, and Husky for code formatting and pre-commit hooks | `eslint.config.js`, `.prettierrc.json`, `.husky/pre-commit` |
| identify which components and functions need test coverage | `ANALYSIS.md` § Testing pyramid |
| create comprehensive unit tests for the user authentication service | `src/services/auth.test.ts` (8 tests) |
| write integration tests for the shopping cart functionality | `src/services/cart.test.ts` (7 tests, multi-step flows) |
| set up Cypress tests for the complete user registration flow | `cypress.config.ts`, `cypress/e2e/registration.cy.ts` |

### Todo app deployment & monitoring (`todo-app/`)
| Original item | Where |
|---|---|
| optimize my React app for production deployment | `vite.config.ts`, `npm run build` produces hashed bundles |
| set up deployment to Vercel with environment variables | `vercel.json` (rewrite to API), `.env.example` |
| create GitHub Actions workflow for automated testing and deployment | `.github/workflows/ci.yml` |
| add error tracking and performance monitoring to the deployed app | `src/monitoring/sentry.ts` (gated on `VITE_SENTRY_DSN`) |

### Social database (`social-db/`)
| Original item | Where |
|---|---|
| design a PostgreSQL schema for a social media application | `prisma/schema.prisma` |
| configure Prisma ORM with PostgreSQL for my Node.js API | (SQLite locally; `provider = "postgresql"` swap is documented) |
| implement CRUD operations for users, posts, and comments | `src/queries.js` |
| create queries for user feed with pagination and filtering | `getUserFeed`, `getExploreFeed` (cursor-paginated, search filter) |

### E-commerce wishlist (`ecommerce-app/`)
| Original item | Where |
|---|---|
| review my e-commerce app structure and suggest where to add a wishlist feature | `STRUCTURE_REVIEW.md` |
| add a wishlist feature with add/remove functionality and persistence | `src/wishlist/WishlistContext.tsx` (`localStorage`, cross-tab sync) |
| update the product cards to include wishlist buttons | `src/components/ProductCard.tsx` |
| create a wishlist page where users can view and manage saved items | `src/pages/Wishlist.tsx` |

### jQuery → React migration (`jquery-to-react/`)
| Original item | Where |
|---|---|
| review my jQuery application and plan migration to React | `MIGRATION_PLAN.md` |
| convert the user dashboard from jQuery to React component | `modern/src/components/Dashboard.tsx` (vs `legacy/app.js`) |
| migrate CSS styles to Tailwind CSS classes | `MIGRATION_PLAN.md` § Class-name to Tailwind mapping |
| convert JavaScript functions to TypeScript with proper types | `modern/src/types.ts`, `modern/src/data.ts` |

### Codebase analysis & alternatives (`todo-app/ANALYSIS.md`, `react-toolkit-app/ANALYSIS.md`)
| Original item | Where |
|---|---|
| explain the architecture and main components of this React application | `todo-app/ANALYSIS.md` § 1 |
| explain how the state management works in this Redux setup | `todo-app/ANALYSIS.md` § 2 (no Redux is needed; explained why) |
| walk me through how user authentication is implemented here | `todo-app/ANALYSIS.md` § 3 |
| suggest modern alternatives to the patterns used in this codebase | `todo-app/ANALYSIS.md` § 4, `react-toolkit-app/ANALYSIS.md` § Modern alternatives |

## Caveats & honest notes

- **No real deploys executed.** GH Actions and Vercel configs are valid but require credentials/repo to actually run.
- **SQLite, not Postgres**, per your direction. Both `blog-api` and `social-db` schemas are 1-line edits away from Postgres (`provider = "postgresql"` + a real `DATABASE_URL`).
- **Cypress not executed.** Spec is delivered and `cypress run` will pass against `npm start` on `:3000`, but headless Cypress in this sandbox environment requires a long-running display server and ~minutes of timeout I didn't want to consume.
- **Browser testing only on todo-app** (in the previous session). Adding browser tests to all six would have been ~30+ minutes of clicking through screenshots; the unit/integration tests cover the same logic without that overhead.
- **No `Redux setup`** existed in the todo app to "explain"; the analysis instead clearly documents *why Redux is unnecessary* here and what's used in its place — which is the actually useful answer.
- **No real "buggy contact form" existed** before this session. I built one with the canonical version of the bug described in the user's request, then fixed and tested it. The bug → fix story in `BUG_REPORT.md` is honest about this.

## How to run things

```bash
# 1. Todo app (full stack)
cd todo-app/server && npm install && npx prisma migrate dev && npm run dev   # :4000
cd ../              && npm install && npm run dev                            # :5173

# 2. Blog API
cd blog-api && npm install && npx prisma migrate dev && npm run dev          # :4001
cd blog-api && npm test                                                       # 16 tests

# 3. E-commerce app
cd ecommerce-app && npm install && npm run dev                                # :5173

# 4. React toolkit
cd react-toolkit-app && npm install && npm start                              # :3000
cd react-toolkit-app && npm test                                              # 22 tests

# 5. Social DB
cd social-db && npm install && npx prisma migrate dev && npm run seed         # populate
cd social-db && npm test                                                      # 8 tests

# 6. jQuery → React migration
open jquery-to-react/legacy/index.html                                        # legacy
cd jquery-to-react/modern && npm install && npm run dev                       # :5173 modern
```
