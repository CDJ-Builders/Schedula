import { useId, type InputHTMLAttributes } from 'react';
import { enforceNumberBounds, enforceTextLimit } from '../../lib/inputLimits';
import styles from './Input.module.css';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  error?: string | null;
  hint?: string;
  onValueChange?: (value: string, limitError: string | null) => void;
  onChange?: InputHTMLAttributes<HTMLInputElement>['onChange'];
}

export function Input({
  label,
  error,
  hint,
  id,
  maxLength,
  min,
  max,
  type = 'text',
  className,
  onValueChange,
  onChange,
  ...rest
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const describedBy = [error ? errorId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        type={type}
        maxLength={maxLength}
        min={min}
        max={max}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={[styles.input, error ? styles.invalid : '', className ?? ''].filter(Boolean).join(' ')}
        onChange={(event) => {
          onChange?.(event);
          if (onValueChange) {
            const raw = event.target.value;
            if (type === 'number') {
              const minNum = min !== undefined ? Number(min) : undefined;
              const maxNum = max !== undefined ? Number(max) : undefined;
              const res = enforceNumberBounds(raw, minNum, maxNum);
              onValueChange(res.value, res.error);
            } else if (maxLength !== undefined && maxLength > 0) {
              const res = enforceTextLimit(raw, maxLength);
              onValueChange(res.value, res.error);
            } else {
              onValueChange(raw, null);
            }
          }
        }}
        {...rest}
      />
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className={styles.error} role="status" aria-live="polite">
          {error}
        </p>
      ) : null}
    </div>
  );
}
