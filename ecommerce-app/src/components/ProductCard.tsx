import { Link } from "react-router-dom";
import type { Product } from "../types";
import { useWishlist } from "../wishlist/useWishlist";

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { has, toggle } = useWishlist();
  const saved = has(product.id);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <Link to={`/product/${product.id}`} className="block">
        <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-indigo-50 to-violet-100 text-7xl dark:from-slate-800 dark:to-indigo-950">
          <span aria-hidden>{product.emoji}</span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {product.category}
        </p>
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
          <Link to={`/product/${product.id}`} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-bold text-slate-900 dark:text-slate-50">
            ${product.price}
          </span>
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            onClick={() => toggle(product.id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              saved
                ? "bg-rose-500 text-white hover:bg-rose-600"
                : "border border-slate-300 text-slate-700 hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:text-slate-200 dark:hover:border-rose-400 dark:hover:text-rose-400"
            }`}
          >
            {saved ? "Saved" : "Save"}
          </button>
        </p>
      </div>
    </article>
  );
}
