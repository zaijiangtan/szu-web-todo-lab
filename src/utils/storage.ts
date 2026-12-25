import type { Todo } from '../types/todo';
import { parseTodoArray } from './validation';

export const STORAGE_KEY = 'szu_web_todo_items_v1';

export interface LoadStorageResult {
  todos: Todo[];
  warning: string | null;
  initialized: boolean;
}

/**
 * 安全读取 localStorage：
 * 1. 非法 JSON 不崩溃，回退为空列表并返回提示；
 * 2. 字段类型错误的数据由运行时校验拒绝，不使用 `as Todo[]` 断言欺骗编译器。
 */
export function loadTodosFromStorage(): LoadStorageResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { todos: [], warning: null, initialized: false };
    }
    const parsed: unknown = JSON.parse(raw);
    const checked = parseTodoArray(parsed);
    if (!checked.ok) {
      return {
        todos: [],
        warning: `本地缓存数据格式非法，已安全回退为空列表：${checked.message}`,
        initialized: true,
      };
    }
    return { todos: checked.value, warning: null, initialized: true };
  } catch {
    return {
      todos: [],
      warning: '本地缓存 JSON 解析失败，已安全回退为空列表',
      initialized: true,
    };
  }
}

export function saveTodosToStorage(todos: Todo[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (err) {
    console.warn('保存 localStorage 失败:', err);
  }
}
