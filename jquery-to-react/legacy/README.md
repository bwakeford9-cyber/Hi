# Legacy jQuery Dashboard

A small "Sales Dashboard" built the way many real production apps were assembled circa 2010–2018: jQuery + plain CSS + a single global `app.js`.

**Run it:** open `index.html` directly in a browser, or serve the folder with any static server (e.g. `python3 -m http.server`).

## What it does

- Lists 8 products grouped by category (apparel / audio / home)
- Filter buttons: All / Apparel / Audio / Home
- Live search box
- Three stat tiles: Total visible / Revenue (mock) / Top product

## Why it's hard to maintain

- **State scattered across the DOM** — `state.filter` lives in JS, but "which button is active" lives in a CSS class on a button
- **Imperative `render()`** rebuilds the entire `<ul>` on every change, hand-stitching elements with `$("<li/>")`
- **Event handlers are global** — there's no isolation between concerns
- **No types, no tests, no module boundaries** — every change risks breaking something else

The [`MIGRATION_PLAN.md`](../MIGRATION_PLAN.md) at the repo root walks through how this maps onto a React component tree, and `../modern/` contains the full rewrite.
