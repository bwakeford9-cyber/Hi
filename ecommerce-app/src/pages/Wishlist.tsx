import { Link } from "react-router-dom";
import { products } from "../data/products";
import { useWishlist } from "../wishlist/useWishlist";

export default function Wishlist() {
  const { ids, remove, clear, count } = useWishlist();
  const items = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is (typeof products)[number] => Boolean(p));

  if (count === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          Your wishlist is empty
        </h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Save items from the catalog and they'll show up here.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <section>
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Your wishlist
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {count} {count === 1 ? "item" : "items"} saved.
          </p>
        </div>
        <button
          type="button"
          onClick={clear}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:text-slate-200"
        >
          Clear all
        </button>
      </header>

      <ul className="space-y-3">
        {items.map((p) => (
          <li
            key={p.id}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 to-violet-100 text-3xl dark:from-slate-800 dark:to-indigo-950">
              <span aria-hidden>{p.emoji}</span>
            </div>
            <div className="flex-1">
              <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {p.category}
              </p>
              <Link
                to={`/product/${p.id}`}
                className="text-base font-semibold text-slate-900 hover:underline dark:text-slate-50"
              >
                {p.name}
              </Link>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-50">${p.price}</p>
            </div>
            <button
              type="button"
              onClick={() => remove(p.id)}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30 dark:hover:text-rose-300"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
