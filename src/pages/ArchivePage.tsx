import { Link } from 'react-router-dom';
import { TodoList } from '../components/TodoList';
import type { Todo } from '../types/todo';

interface ArchivePageProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ArchivePage({ todos, onToggle, onDelete }: ArchivePageProps) {
  const archived = todos.filter((t) => t.completed);

  return (
    <section>
      <div className="filters">
        <h2 style={{ margin: 0, fontSize: 17 }}>归档任务（已完成 {archived.length} 项）</h2>
        <Link className="btn-link" to="/">
          返回任务列表
        </Link>
      </div>
      <TodoList
        todos={archived}
        onToggle={onToggle}
        onDelete={onDelete}
        emptyText="暂无已完成的归档任务"
      />
    </section>
  );
}
