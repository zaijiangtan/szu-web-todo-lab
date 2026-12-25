import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { useTodosApi } from './hooks/useTodosApi';
import { ArchivePage } from './pages/ArchivePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { TodoDetailPage } from './pages/TodoDetailPage';
import { TodoListPage } from './pages/TodoListPage';

export function App() {
  const {
    todos,
    status,
    errorMessage,
    notice,
    reload,
    addTodo,
    addBatchDemo,
    toggleTodo,
    deleteTodo,
  } = useTodosApi();

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <main className="app-shell">
        <header className="app-header">
          <h1>Todo 综合应用 (W15 / V5.0)</h1>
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
                status={status}
                errorMessage={errorMessage}
                notice={notice}
                onReload={reload}
                onAdd={addTodo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onBatchDemo={addBatchDemo}
              />
            }
          />
          <Route
            path="/archive"
            element={
              <ArchivePage
                todos={todos}
                onToggle={(id) => void toggleTodo(id)}
                onDelete={(id) => void deleteTodo(id)}
              />
            }
          />
          <Route
            path="/todos/:id"
            element={
              <TodoDetailPage
                todos={todos}
                onToggle={(id) => void toggleTodo(id)}
                onDelete={(id) => void deleteTodo(id)}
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
