import type { Todo } from '../types/todo';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  emptyText?: string;
}

export function TodoList({
  todos,
  onToggle,
  onDelete,
  emptyText = '暂无任务',
}: TodoListProps) {
  if (todos.length === 0) {
    return <p className="empty-state">{emptyText}</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
