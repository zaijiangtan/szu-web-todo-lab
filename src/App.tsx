import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { useLocalTodos } from './hooks/useLocalTodos';
import { ArchivePage } from './pages/ArchivePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { TodoDetailPage } from './pages/TodoDetailPage';
import { TodoListPage } from './pages/TodoListPage';

export function App() {
  const { todos, warning, addTodo, addBatchDemo, toggleTodo, deleteTodo } =
    useLocalTodos();

  return (
    <BrowserRouter>
      <main className="app-shell">
        <header className="app-header">
          <h1>Todo 多页面应用 (W14 自定义 Hook 与性能优化)</h1>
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
                onAdd={addTodo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onBatchDemo={addBatchDemo}
                warning={warning}
              />
            }
          />
          <Route
            path="/archive"
            element={
              <ArchivePage
                todos={todos}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
              />
            }
          />
          <Route
            path="/todos/:id"
            element={
              <TodoDetailPage
                todos={todos}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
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
