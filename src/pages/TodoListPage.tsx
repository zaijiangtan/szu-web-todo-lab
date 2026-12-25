import { useMemo, useState } from 'react';
import { TodoInput } from '../components/TodoInput';
import { TodoList } from '../components/TodoList';
import type { Todo, TodoFilter } from '../types/todo';

interface TodoListPageProps {
  todos: Todo[];
  onAdd: (title: string, description: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onBatchDemo: () => void;
  warning: string | null;
}

export function TodoListPage({
  todos,
  onAdd,
  onToggle,
  onDelete,
  onBatchDemo,
  warning,
}: TodoListPageProps) {
  const [filter, setFilter] = useState<TodoFilter>('all');

  const visibleTodos = useMemo(() => {
    return todos.filter((item) => {
      if (filter === 'active') return !item.completed;
      if (filter === 'completed') return item.completed;
      return true;
    });
  }, [todos, filter]);

  const activeCount = useMemo(
    () => todos.reduce((count, t) => count + (t.completed ? 0 : 1), 0),
    [todos]
  );

  return (
    <section>
      {warning && (
        <p className="feedback warn" role="alert">
          {warning}
        </p>
      )}
      <TodoInput onAdd={onAdd} />
      <div className="filters">
        <div className="filter-tabs" role="tablist" aria-label="筛选任务">
          {(['all', 'active', 'completed'] as const).map((key) => (
            <button
              key={key}
              type="button"
              className={filter === key ? 'active' : 'btn-secondary'}
              onClick={() => setFilter(key)}
            >
              {key === 'all' ? '全部' : key === 'active' ? '进行中' : '已完成'}
            </button>
          ))}
        </div>
        <div className="todo-actions">
          <span className="feedback info" style={{ margin: 0 }}>
            待办 {activeCount} / 共 {todos.length}
          </span>
          <button type="button" className="btn-secondary" onClick={onBatchDemo}>
            连续添加两条
          </button>
        </div>
      </div>
      <TodoList
        todos={visibleTodos}
        onToggle={onToggle}
        onDelete={onDelete}
        emptyText="当前筛选下暂无任务"
      />
    </section>
  );
}
