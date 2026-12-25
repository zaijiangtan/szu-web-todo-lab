import type { Todo } from '../types/todo';
import { loadTodosFromStorage, saveTodosToStorage } from '../utils/storage';
import { isTodo, parseTodoArray } from '../utils/validation';
import { ApiError } from './errors';

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;
const API_BASE_URL = (RAW_BASE_URL && RAW_BASE_URL.trim().length > 0 ? RAW_BASE_URL : '/api').replace(/\/$/, '');
const RAW_TIMEOUT = Number(import.meta.env.VITE_REQUEST_TIMEOUT_MS);
const DEFAULT_TIMEOUT_MS = Number.isFinite(RAW_TIMEOUT) && RAW_TIMEOUT > 0 ? RAW_TIMEOUT : 5000;
export const USE_MOCK = String(import.meta.env.VITE_USE_MOCK ?? 'false').toLowerCase() === 'true';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
  query?: string;
}

interface Envelope {
  code: number;
  message?: string;
  data?: unknown;
}

function isEnvelope(value: unknown): value is Envelope {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return typeof obj.code === 'number';
}

/**
 * 核心 Fetch 请求封装：
 * 1. 检查 response.ok；
 * 2. 区分 network / http / business / data 四类错误；
 * 3. 通过 AbortController 合并调用方取消信号与超时信号，并清理定时器。
 */
async function requestEnvelope(path: string, options: RequestOptions = {}): Promise<unknown> {
  const { method = 'GET', body, signal, timeoutMs = DEFAULT_TIMEOUT_MS, query = '' } = options;

  const controller = new AbortController();
  let didTimeout = false;

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      throw new ApiError({ kind: 'network', message: '请求已取消', isAborted: true });
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timer = globalThis.setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}${query}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ApiError({
        kind: 'http',
        status: response.status,
        message: `服务端返回异常状态 ${response.status} ${response.statusText || ''}`.trim(),
      });
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch (cause) {
      throw new ApiError({
        kind: 'data',
        message: '响应体不是合法 JSON',
        cause,
      });
    }

    if (!isEnvelope(payload)) {
      throw new ApiError({
        kind: 'data',
        message: '响应缺少约定的 code 字段',
      });
    }

    if (payload.code !== 0) {
      throw new ApiError({
        kind: 'business',
        code: payload.code,
        message: payload.message ?? '业务处理失败',
      });
    }

    return payload.data;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (didTimeout) {
      throw new ApiError({
        kind: 'network',
        isTimeout: true,
        message: `请求超过 ${timeoutMs}ms 未响应`,
        cause: err,
      });
    }
    if (signal?.aborted) {
      throw new ApiError({
        kind: 'network',
        isAborted: true,
        message: '请求因页面切换或新请求发起而被取消',
        cause: err,
      });
    }
    throw new ApiError({
      kind: 'network',
      message: err instanceof Error ? err.message : '网络连接失败',
      cause: err,
    });
  } finally {
    globalThis.clearTimeout(timer);
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }
}

const SEED_TODOS: Todo[] = [
  {
    id: 'todo-seed-1',
    title: '完成 W13 路由与参数校验',
    description: '支持 /、/archive、/todos/:id 与 404 回退',
    completed: true,
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'todo-seed-2',
    title: '验证 V5.0 四类错误处理与取消逻辑',
    description: '区分 network / http / business / data 错误与 AbortController',
    completed: false,
    createdAt: '2026-12-15T10:30:00.000Z',
  },
];

export async function fetchTodos(signal?: AbortSignal, query = ''): Promise<Todo[]> {
  if (USE_MOCK) {
    const loaded = loadTodosFromStorage();
    if (loaded.warning) {
      throw new ApiError({ kind: 'data', message: loaded.warning });
    }
    if (!loaded.initialized) {
      saveTodosToStorage(SEED_TODOS);
      return SEED_TODOS;
    }
    return loaded.todos;
  }
  const data = await requestEnvelope('/todos', { signal, query });
  const checked = parseTodoArray(data);
  if (!checked.ok) {
    throw new ApiError({ kind: 'data', message: checked.message });
  }
  return checked.value;
}

export async function createTodo(
  title: string,
  description: string,
  signal?: AbortSignal
): Promise<Todo> {
  if (USE_MOCK) {
    const next: Todo = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      description,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    const current = loadTodosFromStorage().todos;
    saveTodosToStorage([next, ...current]);
    return next;
  }
  const data = await requestEnvelope('/todos', {
    method: 'POST',
    body: { title, description },
    signal,
  });
  if (!isTodo(data)) {
    throw new ApiError({ kind: 'data', message: '创建任务返回的数据结构不合法' });
  }
  return data;
}

export async function toggleTodoRemote(
  id: string,
  completed: boolean,
  signal?: AbortSignal
): Promise<Todo> {
  if (USE_MOCK) {
    const current = loadTodosFromStorage().todos;
    const found = current.find((t) => t.id === id);
    if (!found) {
      throw new ApiError({ kind: 'business', code: 4004, message: `任务 ${id} 不存在` });
    }
    const updated: Todo = { ...found, completed };
    saveTodosToStorage(current.map((t) => (t.id === id ? updated : t)));
    return updated;
  }
  const data = await requestEnvelope(`/todos/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { completed },
    signal,
  });
  if (!isTodo(data)) {
    throw new ApiError({ kind: 'data', message: '更新任务返回的数据结构不合法' });
  }
  return data;
}

export async function deleteTodoRemote(id: string, signal?: AbortSignal): Promise<void> {
  if (USE_MOCK) {
    const current = loadTodosFromStorage().todos;
    saveTodosToStorage(current.filter((t) => t.id !== id));
    return;
  }
  await requestEnvelope(`/todos/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    signal,
  });
}
