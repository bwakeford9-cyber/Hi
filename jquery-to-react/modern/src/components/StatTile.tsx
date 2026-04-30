import { memo } from "react";

interface Props {
  label: string;
  value: string | number;
}

const StatTile = memo(function StatTile({ label, value }: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
});

export default StatTile;
