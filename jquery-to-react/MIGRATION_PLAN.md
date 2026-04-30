# jQuery → React + TypeScript + Tailwind: Migration Plan

This document explains how the dashboard in [`legacy/`](./legacy/) was migrated to the modern React + TS + Tailwind app in [`modern/`](./modern/).

## 1. Review of the legacy app

| Concern | Where it lives in jQuery |
|---|---|
| Data | `var products` array inside the IIFE |
| Filter / search state | `var state = { filter, search }` |
| DOM updates | `$("#product-list").empty()` + manual `$("<li/>")` builds |
| Filter button "active" indicator | A CSS class toggled by an event handler |
| Stats (total / revenue / top) | `$('[data-stat="..."] .value').text(...)` |
| Empty-state | `$("#empty").prop("hidden", list.length !== 0)` |

Pain points:

1. **State in two places.** `state.filter` is the source of truth, but the active class on the filter button can drift.
2. **Imperative rendering.** `render()` is a 35-line function that hand-builds DOM trees on every change.
3. **Selector coupling.** Every CSS-id rename or markup tweak requires hunting through `app.js`.
4. **No type safety.** Misspelt `SOLD["p9"]` silently returns `undefined`.

## 2. Component decomposition

The legacy `render()` function maps directly onto a React component tree:

```
<App />
└── <Dashboard products>
    ├── <SearchBox value onChange />
    ├── <StatsRow stats />
    │     ├── <StatTile />   (Total)
    │     ├── <StatTile />   (Revenue)
    │     └── <StatTile />   (Top product)
    ├── <FilterBar filter onChange />
    │     └── <FilterButton /> × 4
    └── <ProductList items />
          └── <ProductCard /> × N
```

State strategy:
- `filter`, `search` → `useState` in `<Dashboard>`
- `visibleProducts`, `stats` → `useMemo` derived from those
- No global state needed; the dashboard is a single screen

## 3. Class-name to Tailwind mapping

| Legacy CSS | Tailwind |
|---|---|
| `.topbar` | `flex items-center justify-between mb-6` |
| `.stat` | `rounded-2xl border border-slate-200 bg-white p-4` |
| `.filter.active` | `bg-indigo-600 text-white border-indigo-600` |
| `.product.out` | `opacity-50` |
| `.products` (auto-fill grid) | `grid gap-3 grid-cols-[repeat(auto-fill,minmax(220px,1fr))]` |

## 4. JS → TypeScript

`products`, `SOLD`, `Filter`, `Stats` are all typed in `modern/src/types.ts`. Stable interfaces become enforced at compile time, eliminating the "typo returned undefined" class of bug.

## 5. Step-by-step migration recipe (for your own apps)

1. **Freeze legacy** — branch + lock dependencies. No new features in the old codebase.
2. **Inventory state** — list every variable, every CSS class that's toggled, every `data-*` attribute. That list *is* your future React state shape.
3. **Identify components** — anywhere the legacy code does DOM mutation is a component boundary.
4. **Rewrite leaf-first** — start with `<ProductCard>`, prove the design, then climb up.
5. **Strangler-fig integration** (for mid-sized apps) — mount React into a single `<div id="root">` inside the legacy page, migrate sections one at a time.
6. **TypeScript model first** — derive types from your existing data shape; the compiler will guide every refactor.
7. **Tailwind sweep** — translate one CSS rule per element; commit after each component. Don't rewrite styles and structure in the same change.
8. **Delete legacy CSS / JS** as soon as a section is fully migrated; no parallel maintenance.

## 6. Side-by-side

| | Legacy (jQuery) | Modern (React+TS+Tailwind) |
|---|---|---|
| Files | `index.html`, `app.js`, `styles.css` | `src/{App,Dashboard,components,types}.tsx` + Tailwind |
| Lines of code | ~120 | ~140 (with types & components) |
| State management | Mutable globals + DOM | `useState` + `useMemo` in one component |
| Type safety | None | Full TS strict mode |
| Tests | None | Easy to add (RTL, Vitest) |
| Theming | One CSS file | Tailwind utility classes, dark-mode-ready |
| Bundle size | ~90 KB (jQuery) | ~145 KB gzipped (React+app), but tree-shakable |

The lines-of-code count is *almost identical* once you account for type definitions, but every line in the modern version is now declarative, testable, and refactor-safe.
