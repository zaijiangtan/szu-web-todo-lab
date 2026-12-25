import { useEffect, useState } from 'react';
import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';
import type { Todo } from './types/todo';
import { loadTodosFromStorage, saveTodosToStorage } from './utils/storage';

export function App() {
  const [initial] = useState(() => loadTodosFromStorage());
  const [todos, setTodos] = useState<Todo[]>(initial.todos);
  const [storageWarning, setStorageWarning] = useState<string | null>(initial.warning);

  useEffect(() => {
    saveTodosToStorage(todos);
  }, [todos]);

  // 使用函数式更新：确保同一事件内连续调用 addTodo 两次时不会基于旧快照互相覆盖
  const handleAdd = (title: string, description: string) => {
    const next: Todo = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      description,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTodos((prev) => [next, ...prev]);
    if (storageWarning) setStorageWarning(null);
  };

  const handleBatchDemo = () => {
    const base = Date.now();
    setTodos((prev) => [
      { id: `${base}-a`, title: '连续任务 A', description: '函数式更新测试', completed: false, createdAt: new Date(base).toISOString() },
      ...prev,
    ]);
    setTodos((prev) => [
      { id: `${base}-b`, title: '连续任务 B', description: '函数式更新测试', completed: false, createdAt: new Date(base).toISOString() },
      ...prev,
    ]);
  };

  const handleToggle = (id: string) => {
    setTodos((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleDelete = (id: string) => {
    setTodos((prev) => prev.filter((item) => item.id !== id));
  };

  const doneCount = todos.filter((t) => t.completed).length;

  return (
    <main className="app-shell">
      <header className="app-header">
        <h1>Todo 应用 (W12 状态提升与持久化)</h1>
        <span>
          共 {todos.length} 项 / 已完成 {doneCount} 项
        </span>
      </header>
      {storageWarning && (
        <p className="feedback warn" role="alert">
          {storageWarning}
        </p>
      )}
      <TodoInput onAdd={handleAdd} />
      <div className="filters">
        <button type="button" className="btn-secondary" onClick={handleBatchDemo}>
          测试连续添加两条任务
        </button>
      </div>
      <TodoList
        todos={todos}
        onToggle={handleToggle}
        onDelete={handleDelete}
      />
    </main>
  );
}

export default App;
