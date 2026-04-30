import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Todo } from "../types";
import SortableTodoItem from "./SortableTodoItem";

interface TodoListProps {
  todos: Todo[];
  draggable: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onReorder: (ids: string[]) => void;
}

export default function TodoList({
  todos,
  draggable,
  onToggle,
  onDelete,
  onEdit,
  onReorder,
}: TodoListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
        <p className="text-base font-medium text-slate-500 dark:text-slate-400">
          Nothing here yet
        </p>
        <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
          Add your first task above to get started.
        </p>
      </div>
    );
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = todos.findIndex((t) => t.id === active.id);
    const newIndex = todos.findIndex((t) => t.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const next = arrayMove(todos, oldIndex, newIndex).map((t) => t.id);
    onReorder(next);
  };

  if (!draggable) {
    return (
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {todos.map((todo) => (
          <li key={todo.id}>
            <SortableTodoItem
              todo={todo}
              onToggle={onToggle}
              onDelete={onDelete}
              onEdit={onEdit}
            />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={todos.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {todos.map((todo) => (
            <li key={todo.id}>
              <SortableTodoItem
                todo={todo}
                onToggle={onToggle}
                onDelete={onDelete}
                onEdit={onEdit}
              />
            </li>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
