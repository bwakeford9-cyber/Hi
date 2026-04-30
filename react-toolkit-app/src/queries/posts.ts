import { useQuery } from "@tanstack/react-query";

export interface Post {
  id: string;
  title: string;
  body: string;
}

async function fetchPosts(): Promise<Post[]> {
  const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=5");
  if (!res.ok) throw new Error(`Failed to load posts (${res.status})`);
  return res.json();
}

/**
 * Demonstrates "update state management to use React Query for server state":
 * server data lives in the query cache, components just call this hook.
 * No reducers, no loading flags duplicated in component state.
 */
export function usePosts() {
  return useQuery({ queryKey: ["posts"], queryFn: fetchPosts, staleTime: 60_000 });
}
