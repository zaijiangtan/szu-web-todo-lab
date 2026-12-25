import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, formatApiError } from '../api/errors';
import {
  createTodo,
  deleteTodoRemote,
  fetchTodos,
  toggleTodoRemote,
  USE_MOCK,
} from '../api/todoApi';
import type { Todo } from '../types/todo';
import { loadTodosFromStorage, saveTodosToStorage } from '../utils/storage';

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

/**
 * V5.0 API 驱动的自定义 Hook：
 * - 管理 loading / error / data 三态；
 * - 使用 AbortController 与递增 requestIdRef 防止竞态覆盖；
 * - 组件卸载时自动取消在途请求，区分超时与生命周期清理。
 */
export function useTodosApi() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [status, setStatus] = useState<RequestStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const loadTodos = useCallback(async (query = '') => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const reqId = requestIdRef.current + 1;
    requestIdRef.current = reqId;

    setStatus('loading');
    setErrorMessage(null);
    setNotice(null);

    try {
      const list = await fetchTodos(controller.signal, query);
      if (reqId !== requestIdRef.current) return;
      setTodos(list);
      setStatus('success');
      if (!USE_MOCK) {
        saveTodosToStorage(list);
      }
    } catch (err) {
      if (err instanceof ApiError && err.isAborted) {
        return;
      }
      if (reqId !== requestIdRef.current) return;
      setStatus('error');
      if (err instanceof ApiError) {
        setErrorMessage(formatApiError(err));
      } else {
        setErrorMessage('请求失败：发生未知异常');
      }
      // 仅在网络不可用或本地调试时提示可查看本地缓存（不伪造接口成功）
      const fallback = loadTodosFromStorage();
      if (fallback.warning) {
        setNotice(fallback.warning);
      }
    }
  }, []);

  useEffect(() => {
    void loadTodos();
    return () => {
      abortRef.current?.abort();
    };
  }, [loadTodos]);

  const addTodo = useCallback(async (title: string, description: string) => {
    setErrorMessage(null);
    try {
      const created = await createTodo(title, description);
      setTodos((prev) => [created, ...prev]);
      setStatus('success');
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? formatApiError(err) : '新增任务失败');
    }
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
    setNotice('已通过函数式更新在本地连续追加两条任务（点击刷新可重新从接口同步）。');
  }, []);

  const toggleTodo = useCallback(
    async (id: string) => {
      const target = todos.find((t) => t.id === id);
      if (!target) return;
      setErrorMessage(null);
      try {
        const updated = await toggleTodoRemote(id, !target.completed);
        setTodos((prev) => prev.map((item) => (item.id === id ? updated : item)));
      } catch (err) {
        setErrorMessage(err instanceof ApiError ? formatApiError(err) : '更新状态失败');
      }
    },
    [todos]
  );

  const deleteTodo = useCallback(async (id: string) => {
    setErrorMessage(null);
    try {
      await deleteTodoRemote(id);
      setTodos((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? formatApiError(err) : '删除任务失败');
    }
  }, []);

  return {
    todos,
    status,
    errorMessage,
    notice,
    reload: loadTodos,
    addTodo,
    addBatchDemo,
    toggleTodo,
    deleteTodo,
  };
}
