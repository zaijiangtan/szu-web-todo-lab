import { Link, useParams } from 'react-router-dom';
import type { Todo } from '../types/todo';
import { isValidTodoId } from '../utils/validation';

interface TodoDetailPageProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TodoDetailPage({ todos, onToggle, onDelete }: TodoDetailPageProps) {
  const { id } = useParams<{ id: string }>();

  // 校验动态路由参数，避免非法参数进入业务查询逻辑
  if (!id || !isValidTodoId(id)) {
    return (
      <section className="detail-card">
        <h2>无效的任务 ID</h2>
        <p className="feedback error">参数「{id ?? ''}」不符合合法 ID 格式（仅允许字母、数字、下划线与连字符）。</p>
        <div>
          <Link className="btn-link" to="/">
            返回列表
          </Link>
        </div>
      </section>
    );
  }

  const todo = todos.find((item) => item.id === id);

  if (!todo) {
    return (
      <section className="detail-card">
        <h2>未找到任务</h2>
        <p className="feedback warn">找不到 ID 为「{id}」的任务，可能已被删除或尚未同步。</p>
        <div>
          <Link className="btn-link" to="/">
            返回列表
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="detail-card">
      <h2 style={{ margin: 0 }}>{todo.title}</h2>
      <p>状态：{todo.completed ? '已完成' : '进行中'}</p>
      <p>备注：{todo.description || '（无）'}</p>
      <p>创建时间：{new Date(todo.createdAt).toLocaleString('zh-CN')}</p>
      <div className="todo-actions">
        <button type="button" onClick={() => onToggle(todo.id)}>
          {todo.completed ? '标为未完成' : '标为已完成'}
        </button>
        <button type="button" className="btn-danger" onClick={() => onDelete(todo.id)}>
          删除任务
        </button>
        <Link className="btn-link" to="/">
          返回列表
        </Link>
      </div>
    </section>
  );
}
