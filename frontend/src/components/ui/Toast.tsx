import styles from './Toast.module.css';

export type ToastKind = 'info' | 'success' | 'warning' | 'error';

export interface ToastProps {
  message: string;
  kind?: ToastKind;
  onDismiss?: () => void;
}

export function Toast({ message, kind = 'info', onDismiss }: ToastProps) {
  const classes = [styles.toast, kind !== 'info' ? styles[kind] : ''].filter(Boolean).join(' ');
  return (
    <div className={classes} role={kind === 'error' ? 'alert' : 'status'} aria-live="polite">
      <span>{message}</span>
      {onDismiss ? (
        <button
          type="button"
          className={styles.dismiss}
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          &times;
        </button>
      ) : null}
    </div>
  );
}
