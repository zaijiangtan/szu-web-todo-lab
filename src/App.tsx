import { useEffect, useState } from 'react';
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { ArchivePage } from './pages/ArchivePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { TodoDetailPage } from './pages/TodoDetailPage';
import { TodoListPage } from './pages/TodoListPage';
import type { Todo } from './types/todo';
import { loadTodosFromStorage, saveTodosToStorage } from './utils/storage';

export function App() {
  const [initial] = useState(() => loadTodosFromStorage());
  const [todos, setTodos] = useState<Todo[]>(initial.todos);
  const [storageWarning, setStorageWarning] = useState<string | null>(initial.warning);

  useEffect(() => {
    saveTodosToStorage(todos);
  }, [todos]);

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

  return (
    <BrowserRouter>
      <main className="app-shell">
        <header className="app-header">
          <h1>Todo 多页面应用 (W13 / V4.0)</h1>
          <nav className="nav" aria-label="主导航">
            <NavLink to="/" end>
              任务列表
            </NavLink>
            <NavLink to="/archive">归档页</NavLink>
          </nav>
        </header>
        <Routes>
          <Route
            path="/"
            element={
              <TodoListPage
                todos={todos}
                onAdd={handleAdd}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onBatchDemo={handleBatchDemo}
                warning={storageWarning}
              />
            }
          />
          <Route
            path="/archive"
            element={
              <ArchivePage
                todos={todos}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            }
          />
          <Route
            path="/todos/:id"
            element={
              <TodoDetailPage
                todos={todos}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
