# E-commerce App Structure Review & Wishlist Integration Plan

## Current Structure

```
src/
├── data/products.ts         # Mock product catalog (12 items)
├── types.ts
├── components/
│   ├── ProductCard.tsx      # Card with title, price, image-placeholder, wishlist toggle
│   └── Layout.tsx           # Header (with wishlist link + count) + <Outlet />
├── wishlist/
│   ├── WishlistContext.tsx  # Provider (localStorage-backed)
│   └── useWishlist.ts       # Hook
├── pages/
│   ├── Home.tsx             # Product grid
│   ├── ProductDetail.tsx    # Single product + wishlist toggle
│   └── Wishlist.tsx         # Saved items, with "remove" + "clear all"
├── App.tsx                  # <BrowserRouter> + <Routes>
└── main.tsx
```

## Where the wishlist plugs in

1. **Persistence layer** — A single React Context (`WishlistContext`) holds the array of saved product IDs and persists it to `localStorage` under `ecommerce:wishlist`. This keeps the storage logic in *one* place.

2. **Hook** — `useWishlist()` exposes `{ ids, has, toggle, remove, clear, count }`. Components never touch localStorage directly.

3. **Trigger UI** — `ProductCard` reads `has(product.id)` and calls `toggle(product.id)`. The button is keyboard-accessible (`aria-pressed`) and uses text-only labelling ("Save" / "Saved") — no icon libraries, per the project conventions.

4. **Discovery** — The header in `Layout` shows the live `count` next to a `Wishlist` link, so users always know there's something to come back to.

5. **Management** — A dedicated `/wishlist` page lists saved products and lets users remove individual items or clear everything. Empty-state messaging links back to the catalog.

## Why this design

- **Single source of truth** — only `WishlistContext` reads/writes storage, so a future swap to a real backend is a one-file change.
- **Decoupled UI** — `ProductCard` doesn't know whether wishlist is in localStorage, IndexedDB, or a server; it only consumes the hook.
- **Cross-tab sync** — A `storage` event listener in the provider keeps tabs in sync without any third-party state lib.
- **No bundle bloat** — Avoided Redux / Zustand for ~80 lines of state; Context is the right size here.

## Future-proofing

- Swap `localStorage` for `POST /api/wishlist` calls (use React Query like the todo app) when auth lands.
- Add a guest → user wishlist merge on login (one-shot reconciliation).
- Optionally add a "move to cart" action — the same hook can expose it.
