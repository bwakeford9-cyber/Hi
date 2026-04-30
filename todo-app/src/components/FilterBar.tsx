import type { Filter } from "../types";

interface FilterBarProps {
  filter: Filter;
  setFilter: (f: Filter) => void;
  remaining: number;
  hasCompleted: boolean;
  onClearCompleted: () => void;
}

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" },
];

export default function FilterBar({
  filter,
  setFilter,
  remaining,
  hasCompleted,
  onClearCompleted,
}: FilterBarProps) {
  return (
    <div className="flex flex-col items-stretch gap-3 border-t border-slate-100 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
      <span className="text-slate-500 dark:text-slate-400">
        {remaining} {remaining === 1 ? "item" : "items"} left
      </span>

      <div className="flex items-center justify-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-md px-3 py-1 font-medium transition ${
              filter === key
                ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-300"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onClearCompleted}
        disabled={!hasCompleted}
        className="text-left font-medium text-slate-500 transition hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-slate-500 sm:text-right dark:text-slate-400 dark:hover:text-rose-400"
      >
        Clear completed
      </button>
    </div>
  );
}
