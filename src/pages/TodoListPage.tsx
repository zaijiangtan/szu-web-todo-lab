import { useMemo, useState } from 'react';
import { USE_MOCK } from '../api/todoApi';
import { TodoInput } from '../components/TodoInput';
import { TodoList } from '../components/TodoList';
import type { RequestStatus } from '../hooks/useTodosApi';
import type { Todo, TodoFilter } from '../types/todo';

interface TodoListPageProps {
  todos: Todo[];
  status: RequestStatus;
  errorMessage: string | null;
  notice: string | null;
  onReload: (query?: string) => Promise<void>;
  onAdd: (title: string, description: string) => Promise<void>;
  onToggle: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onBatchDemo: () => void;
}

export function TodoListPage({
  todos,
  status,
  errorMessage,
  notice,
  onReload,
  onAdd,
  onToggle,
  onDelete,
  onBatchDemo,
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

  const isLoading = status === 'loading';

  return (
    <section>
      <div className="filters" style={{ marginTop: 0 }}>
        <span className="feedback info" style={{ margin: 0 }}>
          数据源：{USE_MOCK ? '静态 Mock 模式（localStorage）' : 'API 模式（VITE_API_BASE_URL）'}
        </span>
        <div className="todo-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void onReload()}
            disabled={isLoading}
          >
            {isLoading ? '加载中...' : '刷新列表'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onBatchDemo}
          >
            连续添加两条
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="feedback error" role="alert">
          {errorMessage}{' '}
          <button
            type="button"
            className="btn-secondary"
            style={{ marginLeft: 8, padding: '4px 10px' }}
            onClick={() => void onReload()}
          >
            重试
          </button>
        </div>
      )}

      {notice && (
        <p className="feedback warn" role="status">
          {notice}
        </p>
      )}

      <TodoInput onAdd={(title, desc) => void onAdd(title, desc)} disabled={isLoading} />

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
        <span style={{ fontSize: 13, color: '#4b5563' }}>
          待办 {activeCount} / 共 {todos.length} 项
        </span>
      </div>

      {isLoading ? (
        <p className="empty-state">正在从接口加载待办数据...</p>
      ) : (
        <TodoList
          todos={visibleTodos}
          onToggle={(id) => void onToggle(id)}
          onDelete={(id) => void onDelete(id)}
          emptyText={status === 'error' ? '请求失败，暂无可展示数据' : '当前筛选下暂无任务'}
        />
      )}
    </section>
  );
}
