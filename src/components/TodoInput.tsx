import { useState, type FormEvent } from 'react';
import { validateTodoTitle } from '../utils/validation';

interface TodoInputProps {
  onAdd: (title: string, description: string) => void;
  disabled?: boolean;
}

export function TodoInput({ onAdd, disabled = false }: TodoInputProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const checked = validateTodoTitle(title);
    if (!checked.ok) {
      setFeedback(checked.message);
      return;
    }
    setFeedback(null);
    onAdd(checked.value, description.trim());
    setTitle('');
    setDescription('');
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit} noValidate>
      <div className="todo-form-row">
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (feedback) setFeedback(null);
          }}
          placeholder="输入待办标题（必填，不支持纯空格）"
          aria-label="待办标题"
          disabled={disabled}
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="备注说明（可选）"
          aria-label="备注说明"
          disabled={disabled}
        />
        <button type="submit" disabled={disabled}>
          添加任务
        </button>
      </div>
      {feedback && (
        <p className="feedback error" role="alert">
          {feedback}
        </p>
      )}
    </form>
  );
}
