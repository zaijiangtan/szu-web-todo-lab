export interface LegacyTodo {
  id: string;
  title: string;
  completed: boolean;
}

/**
 * 校验任务标题：去除首尾空白后不能为空，且长度不超过 100 字符。
 * W10 审查重点：ESLint/tsc 通过并不能防止 AI 在重构时误删空白校验逻辑。
 */
export function validateTitle(raw: string): { ok: true; value: string } | { ok: false; message: string } {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { ok: false, message: '任务标题不能为空或仅包含空格' };
  }
  if (trimmed.length > 100) {
    return { ok: false, message: '任务标题长度不能超过 100 个字符' };
  }
  return { ok: true, value: trimmed };
}

/**
 * 命令式 DOM 版 Todo 示例（W10 迁移前基线）：
 * 每次新增/切换/删除都需要手动查询节点、拼接元素并同步计数。
 */
export function mountVanillaTodo(container: HTMLElement): void {
  const state: LegacyTodo[] = [];
  const form = document.createElement('form');
  const input = document.createElement('input');
  input.placeholder = '输入待办事项...';
  const btn = document.createElement('button');
  btn.textContent = '添加';
  const feedback = document.createElement('p');
  const counter = document.createElement('p');
  const list = document.createElement('ul');

  form.append(input, btn);
  container.append(form, feedback, counter, list);

  function renderList(): void {
    list.innerHTML = '';
    for (const item of state) {
      const li = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = item.title;
      if (item.completed) label.style.textDecoration = 'line-through';
      li.append(label);
      list.append(li);
    }
    const done = state.filter((t) => t.completed).length;
    counter.textContent = `总计 ${state.length} 项，已完成 ${done} 项`;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const checked = validateTitle(input.value);
    if (!checked.ok) {
      feedback.textContent = checked.message;
      return;
    }
    feedback.textContent = '';
    state.push({ id: String(Date.now()), title: checked.value, completed: false });
    input.value = '';
    renderList();
  });

  renderList();
}
