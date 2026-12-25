import { Link } from 'react-router-dom';
import type { Todo } from '../types/todo';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  showDetailLink?: boolean;
}

export function TodoItem({
  todo,
  onToggle,
  onDelete,
  showDetailLink = true,
}: TodoItemProps) {
  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <label className="todo-check">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
        />
        <span className="todo-title">{todo.title}</span>
      </label>
      <div className="todo-actions">
        {showDetailLink && (
          <Link className="btn-link" to={`/todos/${encodeURIComponent(todo.id)}`}>
            详情
          </Link>
        )}
        <button
          type="button"
          className="btn-danger"
          onClick={() => onDelete(todo.id)}
        >
          删除
        </button>
      </div>
    </li>
  );
}
