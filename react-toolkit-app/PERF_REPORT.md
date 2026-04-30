# Performance Report — User Dashboard

## Symptom

The dashboard search box felt sluggish on lists of >100 users. React DevTools Profiler showed every keystroke causing the **entire** subtree to re-render.

## Issues identified

| # | Issue | Cost |
|---|---|---|
| 1 | `filteredUsers` was computed inline on every render (`users.filter(...)`) — fresh array each render even when query was unchanged | O(n) per render |
| 2 | `stats` object literal was rebuilt on every render → reference inequality → memoised children invalidated | tile-children re-render |
| 3 | `onSelect` was an inline arrow → new identity every render → `<UserRow>` props always "changed" | row re-renders |
| 4 | `StatTile` and `UserRow` were not memoised, so they always re-rendered with their parent | full subtree |

## Fixes (`src/components/Dashboard.tsx`)

1. **`useMemo`** for both `filteredUsers` and `stats`, keyed on the actual inputs.
2. **`React.memo`** wraps `StatTile` and `UserRow` so identical props skip render.
3. **`useCallback`** for `handleSelect` so its identity is stable across renders.
4. Component split: list rows, stat tiles, and the search box no longer share render scope.

## Result

- Typing in search no longer re-renders stat tiles (they receive identical numeric props).
- Each `UserRow` only re-renders if it becomes selected/unselected or if the user data changes.
- Filtering remains O(n) on actual query changes only.

## Notes for future scaling

- For >10k rows, replace the static `<ul>` with **`react-virtuoso`** or **`react-window`**.
- Move filtering off the main thread with a debounced `useDeferredValue` (React 18+).
- If the data ever becomes server-driven, switch to React Query with `keepPreviousData` for buttery filter changes.
