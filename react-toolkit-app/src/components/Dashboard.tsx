import { memo, useCallback, useMemo, useState } from "react";

/**
 * PERF_REPORT.md notes the issues in the original implementation:
 *   - Stat tiles re-rendered on *every* keystroke in the search box because
 *     they received freshly-computed objects + arrow-function callbacks.
 *   - `filteredUsers` was recomputed inline (O(n) work per keystroke even
 *     when nothing changed).
 *   - The whole dashboard was a single component, so React reconciled the
 *     entire subtree on each filter change.
 *
 * Optimisations applied here:
 *   1. `useMemo` for `filteredUsers` and `stats` (only recomputed when their
 *      dependencies change).
 *   2. `React.memo` on `StatTile` and `UserRow` so identical props skip render.
 *   3. `useCallback` for `onSelect` so its identity is stable across renders.
 */

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member";
  active: boolean;
}

interface DashboardProps {
  users: User[];
}

export default function Dashboard({ users }: DashboardProps) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.includes(q)
    );
  }, [users, query]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.active).length;
    const admins = users.filter((u) => u.role === "admin").length;
    return { total, active, admins, inactive: total - active };
  }, [users]);

  const handleSelect = useCallback((id: string) => setSelectedId(id), []);

  return (
    <section aria-labelledby="dashboard-heading" className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="dashboard-heading" className="text-2xl font-bold">
          User dashboard
        </h2>
        <input
          type="search"
          placeholder="Search by name, email or role…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search users"
          className="w-full max-w-xs rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200"
        />
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Total" value={stats.total} />
        <StatTile label="Active" value={stats.active} />
        <StatTile label="Inactive" value={stats.inactive} />
        <StatTile label="Admins" value={stats.admins} />
      </div>

      <ul role="list" className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
        {filteredUsers.length === 0 && (
          <li className="px-4 py-8 text-center text-slate-500">No users match.</li>
        )}
        {filteredUsers.map((u) => (
          <UserRow
            key={u.id}
            user={u}
            selected={u.id === selectedId}
            onSelect={handleSelect}
          />
        ))}
      </ul>
    </section>
  );
}

interface StatProps {
  label: string;
  value: number;
}

const StatTile = memo(function StatTile({ label, value }: StatProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
});

interface RowProps {
  user: User;
  selected: boolean;
  onSelect: (id: string) => void;
}

const UserRow = memo(function UserRow({ user, selected, onSelect }: RowProps) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(user.id)}
        aria-pressed={selected}
        className={`flex w-full items-center justify-between px-4 py-3 text-left transition ${
          selected ? "bg-indigo-50" : "hover:bg-slate-50"
        }`}
      >
        <span>
          <span className="block font-semibold text-slate-900">{user.name}</span>
          <span className="block text-sm text-slate-500">{user.email}</span>
        </span>
        <span className="flex items-center gap-2 text-xs">
          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
            {user.role}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 font-medium ${
              user.active ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
            }`}
          >
            {user.active ? "active" : "inactive"}
          </span>
        </span>
      </button>
    </li>
  );
});
