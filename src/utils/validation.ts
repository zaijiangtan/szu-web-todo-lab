import type { Todo } from '../types/todo';

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; message: string };

export function validateTodoTitle(raw: string): ValidationResult<string> {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { ok: false, message: '任务标题不能为空或仅包含空格' };
  }
  if (trimmed.length > 100) {
    return { ok: false, message: '任务标题长度不能超过 100 个字符' };
  }
  return { ok: true, value: trimmed };
}

export function isValidTodoId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{1,64}$/.test(id);
}

/**
 * 运行时校验单个 Todo 对象（不能用 TypeScript `as Todo` 断言替代运行时校验）
 */
export function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    isValidTodoId(obj.id) &&
    typeof obj.title === 'string' &&
    obj.title.trim().length > 0 &&
    typeof obj.description === 'string' &&
    typeof obj.completed === 'boolean' &&
    typeof obj.createdAt === 'string' &&
    !Number.isNaN(Date.parse(obj.createdAt))
  );
}

export function parseTodoArray(value: unknown): ValidationResult<Todo[]> {
  if (!Array.isArray(value)) {
    return { ok: false, message: '待办数据格式错误：预期为数组' };
  }
  const result: Todo[] = [];
  for (let i = 0; i < value.length; i += 1) {
    if (!isTodo(value[i])) {
      return { ok: false, message: `第 ${i + 1} 条待办项字段缺失或类型不合法` };
    }
    result.push(value[i]);
  }
  return { ok: true, value: result };
}
