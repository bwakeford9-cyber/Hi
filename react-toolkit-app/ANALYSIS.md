# Architecture Analysis

This project demonstrates several patterns in a single small app:

```
src/
├── services/
│   ├── auth.ts         # Pure auth logic + in-memory backend (no React)
│   └── cart.ts         # Pure cart reducers (no React)
├── hooks/
│   └── useAuth.tsx     # React-flavoured wrapper around the auth service
├── queries/
│   └── posts.ts        # React Query: server state lives in the cache
├── components/
│   ├── ContactForm.tsx # Validated form, full error handling
│   ├── Dashboard.tsx   # Memoised list / stat tiles / search
│   └── PostsList.tsx   # Consumes usePosts()
└── pages/
    └── RegisterPage.tsx
```

### State management strategy

| Concern | Tool | Why |
|---|---|---|
| Server state | **React Query** | Caching, deduping, background refetch — no manual reducers |
| Auth session | **Context + custom hook** | App-wide, infrequent updates |
| Forms | `useState` per field | Ephemeral, doesn't escape the component |
| Cart | Pure reducers in `services/cart.ts` | Trivially testable; UI subscribes via context (or future RQ mutation) |

### Testing pyramid

| Layer | Files | What |
|---|---|---|
| Unit | `services/auth.test.ts`, `services/cart.test.ts` | Pure logic, no DOM |
| Component | `components/ContactForm.test.tsx` | DOM + interactions via RTL |
| Integration | `services/cart.test.ts` (multi-step flows) | End-to-end of pure logic |
| E2E | `cypress/e2e/registration.cy.ts` | Real browser, real DOM, real network |

### Modern alternatives

- **`tRPC`** for the API client → end-to-end type-safety from server to React.
- **`Zod` + `React Hook Form`** for form schemas (single source of truth for validation, types, default values).
- **Vite or Rspack** instead of Webpack for ~10× faster cold starts.
- **MSW (Mock Service Worker)** for tests/demos instead of an in-memory backend.
