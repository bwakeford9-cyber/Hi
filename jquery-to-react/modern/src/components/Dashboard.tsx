import { useMemo, useState } from "react";
import { products, SOLD } from "../data";
import type { Filter, Stats } from "../types";
import SearchBox from "./SearchBox";
import FilterBar from "./FilterBar";
import StatTile from "./StatTile";
import ProductCard from "./ProductCard";

export default function Dashboard() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = filter === "all" || p.category === filter;
      const matchQ = !q || p.name.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [filter, query]);

  const stats = useMemo<Stats>(() => {
    const revenue = visible.reduce((s, p) => s + (SOLD[p.id] ?? 0) * p.price, 0);
    const top = [...visible].sort(
      (a, b) => (SOLD[b.id] ?? 0) - (SOLD[a.id] ?? 0)
    )[0];
    return {
      total: visible.length,
      revenue,
      topProduct: top?.name ?? "—",
    };
  }, [visible]);

  return (
    <div className="min-h-full bg-slate-100 p-6">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Sales Dashboard
          </h1>
          <SearchBox value={query} onChange={setQuery} />
        </header>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatTile label="Total" value={stats.total} />
          <StatTile label="Revenue" value={`$${stats.revenue.toLocaleString()}`} />
          <StatTile label="Top product" value={stats.topProduct} />
        </section>

        <FilterBar value={filter} onChange={setFilter} />

        {visible.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            No products match your filters.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
