import { memo } from "react";
import type { Product } from "../types";

interface Props {
  product: Product;
}

const ProductCard = memo(function ProductCard({ product }: Props) {
  const out = product.stock === 0;
  return (
    <li
      className={`flex flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-4 ${
        out ? "opacity-50" : ""
      }`}
    >
      <span className="text-xs uppercase tracking-wide text-slate-500">
        {product.category}
      </span>
      <span className="font-semibold text-slate-900">{product.name}</span>
      <span className="text-xs text-slate-500">
        {out ? "Out of stock" : `${product.stock} in stock`}
      </span>
      <span className="mt-auto pt-2 font-bold text-slate-900">${product.price}</span>
    </li>
  );
});

export default ProductCard;
