import type { Filter } from "../types";

interface Props {
  value: Filter;
  onChange: (f: Filter) => void;
}

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "apparel", label: "Apparel" },
  { key: "audio", label: "Audio" },
  { key: "home", label: "Home" },
];

export default function FilterBar({ value, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {FILTERS.map(({ key, label }) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            aria-pressed={active}
            className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
              active
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
