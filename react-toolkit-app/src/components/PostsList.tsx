import { usePosts } from "../queries/posts";

export default function PostsList() {
  const { data, isLoading, error } = usePosts();

  if (isLoading) return <p className="text-slate-500">Loading posts…</p>;
  if (error)
    return (
      <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-rose-700">
        {(error as Error).message}
      </p>
    );

  return (
    <ul className="space-y-3">
      {data?.map((p) => (
        <li key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4">
          <h3 className="font-semibold text-slate-900">{p.title}</h3>
          <p className="mt-1 text-sm text-slate-600 line-clamp-3">{p.body}</p>
        </li>
      ))}
    </ul>
  );
}
