import { Link, useParams } from "react-router-dom";
import { products } from "../data/products";
import { useWishlist } from "../wishlist/useWishlist";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const product = products.find((p) => p.id === id);
  const { has, toggle } = useWishlist();

  if (!product) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-lg font-semibold">Product not found.</p>
        <Link to="/" className="mt-4 inline-block text-indigo-600 hover:underline">
          ← Back to catalog
        </Link>
      </div>
    );
  }

  const saved = has(product.id);

  return (
    <article className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <div className="flex aspect-square items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100 text-9xl dark:from-slate-800 dark:to-indigo-950">
        <span aria-hidden>{product.emoji}</span>
      </div>
      <div className="flex flex-col gap-4">
        <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {product.category}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          {product.name}
        </h1>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          ${product.price}
        </p>
        <p className="text-slate-600 dark:text-slate-300">{product.description}</p>
        <button
          type="button"
          aria-pressed={saved}
          onClick={() => toggle(product.id)}
          className={`mt-4 inline-flex w-fit items-center rounded-xl px-5 py-3 text-sm font-semibold transition ${
            saved
              ? "bg-rose-500 text-white hover:bg-rose-600"
              : "border border-slate-300 text-slate-800 hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:text-slate-100"
          }`}
        >
          {saved ? "Saved to wishlist" : "Save to wishlist"}
        </button>
        <Link to="/" className="mt-2 text-sm text-indigo-600 hover:underline">
          ← Back to catalog
        </Link>
      </div>
    </article>
  );
}
