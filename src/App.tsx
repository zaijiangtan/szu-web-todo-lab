import { useState } from 'react';
import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';
import type { Todo } from './types/todo';

export function App() {
  const [todos, setTodos] = useState<Todo[]>([]);

  const handleAdd = (title: string, description: string) => {
    const next: Todo = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      description,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTodos([...todos, next]);
  };

  const handleToggle = (id: string) => {
    setTodos(
      todos.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleDelete = (id: string) => {
    setTodos(todos.filter((item) => item.id !== id));
  };

  const doneCount = todos.filter((t) => t.completed).length;

  return (
    <main className="app-shell">
      <header className="app-header">
        <h1>Todo 应用 (W11 声明式 UI)</h1>
        <span>
          共 {todos.length} 项 / 已完成 {doneCount} 项
        </span>
      </header>
      <TodoInput onAdd={handleAdd} />
      <TodoList
        todos={todos}
        onToggle={handleToggle}
        onDelete={handleDelete}
      />
    </main>
  );
}

export default App;
