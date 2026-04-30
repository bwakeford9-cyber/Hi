import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "../api/client";
import type { Todo } from "../types";

const KEY = ["todos"] as const;

export function useTodosQuery(enabled: boolean) {
  return useQuery({
    queryKey: KEY,
    queryFn: api.listTodos,
    enabled,
  });
}

export function useTodoMutations() {
  const qc = useQueryClient();

  const invalidate = () => qc.invalidateQueries({ queryKey: KEY });

  const create = useMutation({
    mutationFn: (text: string) => api.createTodo(text),
    onSuccess: invalidate,
  });

  const toggle = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      api.updateTodo(id, { completed }),
    onMutate: async ({ id, completed }) => {
      await qc.cancelQueries({ queryKey: KEY });
      const prev = qc.getQueryData<Todo[]>(KEY);
      qc.setQueryData<Todo[]>(KEY, (old) =>
        (old || []).map((t) => (t.id === id ? { ...t, completed } : t))
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(KEY, ctx.prev),
    onSettled: invalidate,
  });

  const edit = useMutation({
    mutationFn: ({ id, text }: { id: string; text: string }) =>
      api.updateTodo(id, { text }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.deleteTodo(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: KEY });
      const prev = qc.getQueryData<Todo[]>(KEY);
      qc.setQueryData<Todo[]>(KEY, (old) => (old || []).filter((t) => t.id !== id));
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(KEY, ctx.prev),
    onSettled: invalidate,
  });

  const reorder = useMutation({
    mutationFn: (ids: string[]) => api.reorderTodos(ids),
    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: KEY });
      const prev = qc.getQueryData<Todo[]>(KEY);
      qc.setQueryData<Todo[]>(KEY, (old) => {
        if (!old) return old;
        const map = new Map(old.map((t) => [t.id, t]));
        return ids
          .map((id, idx) => {
            const t = map.get(id);
            return t ? { ...t, position: idx } : t;
          })
          .filter(Boolean) as Todo[];
      });
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(KEY, ctx.prev),
    onSettled: invalidate,
  });

  const clearCompleted = useMutation({
    mutationFn: api.clearCompleted,
    onSuccess: invalidate,
  });

  return { create, toggle, edit, remove, reorder, clearCompleted };
}
