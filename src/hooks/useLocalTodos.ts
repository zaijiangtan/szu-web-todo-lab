import { useCallback, useEffect, useState } from 'react';
import type { Todo } from '../types/todo';
import { loadTodosFromStorage, saveTodosToStorage } from '../utils/storage';

/**
 * 自定义 Hook：仅复用状态与操作逻辑，每次调用都会生成独立的 State 实例。
 * 如需在多个页面之间共享同一份任务状态，应通过 TodosContext 提供单一状态源。
 */
export function useLocalTodos(initialTodos?: Todo[]) {
  const [todos, setTodos] = useState<Todo[]>(() => {
    if (initialTodos) return initialTodos;
    return loadTodosFromStorage().todos;
  });
  const [warning, setWarning] = useState<string | null>(() => {
    if (initialTodos) return null;
    return loadTodosFromStorage().warning;
  });

  useEffect(() => {
    if (!initialTodos) {
      saveTodosToStorage(todos);
    }
  }, [todos, initialTodos]);

  const addTodo = useCallback((title: string, description: string) => {
    const next: Todo = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      description,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTodos((prev) => [next, ...prev]);
    setWarning(null);
  }, []);

  const addBatchDemo = useCallback(() => {
    const base = Date.now();
    setTodos((prev) => [
      { id: `${base}-a`, title: '连续任务 A', description: '函数式更新测试', completed: false, createdAt: new Date(base).toISOString() },
      ...prev,
    ]);
    setTodos((prev) => [
      { id: `${base}-b`, title: '连续任务 B', description: '函数式更新测试', completed: false, createdAt: new Date(base).toISOString() },
      ...prev,
    ]);
  }, []);

  const toggleTodo = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
    todos,
    warning,
    addTodo,
    addBatchDemo,
    toggleTodo,
    deleteTodo,
  };
}
