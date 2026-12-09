import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  clampTimeWire,
  formatTimeDisplay,
  formatTimeWire,
  from12Hour,
  parseTimeWire,
  to12Hour,
} from '../../lib/time';
import styles from './TimePicker.module.css';

export interface TimePickerProps {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  displayMode?: '12h' | '24h';
  minuteStep?: number;
  min?: string;
  max?: string;
  placeholder?: string;
  error?: string | null;
  disabled?: boolean;
  id?: string;
}

const pad2 = (n: number): string => String(n).padStart(2, '0');

export function TimePicker({
  label,
  value,
  onChange,
  displayMode = '12h',
  minuteStep = 15,
  min,
  max,
  placeholder = 'Choose a time',
  error,
  disabled = false,
  id,
}: TimePickerProps) {
  const autoId = useId();
  const triggerId = id ?? autoId;
  const errorId = `${triggerId}-error`;
  const [open, setOpen] = useState(false);

  const initialParsed = parseTimeWire(value) ?? { hours24: 9, minutes: 0 };
  const initial12 = to12Hour(initialParsed);

  const [hour12, setHour12] = useState(initial12.hour12);
  const [minute, setMinute] = useState(initial12.minute);
  const [period, setPeriod] = useState<'AM' | 'PM'>(initial12.period);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const parsed = parseTimeWire(value);
    if (parsed) {
      const next = to12Hour(parsed);
      setHour12(next.hour12);
      setMinute(next.minute);
      setPeriod(next.period);
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onDocKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onDocKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onDocKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  const stepHour = (delta: number) => {
    setHour12((prev) => ((prev - 1 + delta + 12) % 12) + 1);
  };

  const stepMinute = (delta: number) => {
    setMinute((prev) => (((prev + delta * minuteStep) % 60) + 60) % 60);
  };

  const handleHourKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      stepHour(1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      stepHour(-1);
    }
  };

  const handleMinuteKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      stepMinute(1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      stepMinute(-1);
    }
  };

  const commitSelection = () => {
    const rawWire = formatTimeWire(from12Hour({ hour12, minute, period }));
    const clamped = clampTimeWire(rawWire, min, max, 1);
    onChange(clamped);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const displayValue = formatTimeDisplay(value, displayMode) || placeholder;

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <label className={styles.label} htmlFor={triggerId}>
        {label}
      </label>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        className={[styles.trigger, error ? styles.triggerInvalid : ''].filter(Boolean).join(' ')}
        onClick={() => {
          setOpen((prev) => !prev);
        }}
      >
        <span>{displayValue}</span>
        <svg
          className={styles.chevron}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open ? (
        <div className={styles.popover} role="dialog" aria-label={`Choose ${label}`}>
          <p className={styles.heading}>Time</p>
          <div className={styles.controls}>
            <div className={styles.column}>
              <button
                type="button"
                className={styles.stepBtn}
                aria-label="Add one hour"
                onClick={() => {
                  stepHour(1);
                }}
              >
                +
              </button>
              <div
                role="spinbutton"
                tabIndex={0}
                aria-label="Hour"
                aria-valuemin={1}
                aria-valuemax={12}
                aria-valuenow={hour12}
                className={styles.spinValue}
                onKeyDown={handleHourKeyDown}
              >
                {String(hour12)}
              </div>
              <button
                type="button"
                className={styles.stepBtn}
                aria-label="Subtract one hour"
                onClick={() => {
                  stepHour(-1);
                }}
              >
                &minus;
              </button>
            </div>

            <span className={styles.colon} aria-hidden="true">
              :
            </span>

            <div className={styles.column}>
              <button
                type="button"
                className={styles.stepBtn}
                aria-label={`Add ${String(minuteStep)} minutes`}
                onClick={() => {
                  stepMinute(1);
                }}
              >
                +
              </button>
              <div
                role="spinbutton"
                tabIndex={0}
                aria-label="Minute"
                aria-valuemin={0}
                aria-valuemax={59}
                aria-valuenow={minute}
                className={styles.spinValue}
                onKeyDown={handleMinuteKeyDown}
              >
                {pad2(minute)}
              </div>
              <button
                type="button"
                className={styles.stepBtn}
                aria-label={`Subtract ${String(minuteStep)} minutes`}
                onClick={() => {
                  stepMinute(-1);
                }}
              >
                &minus;
              </button>
            </div>

            <div className={styles.periodGroup} role="radiogroup" aria-label="AM or PM">
              {(['AM', 'PM'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={period === p}
                  className={[styles.periodBtn, period === p ? styles.periodActive : '']
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => {
                    setPeriod(p);
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <button type="button" className={styles.saveBtn} onClick={commitSelection}>
            Save
          </button>
        </div>
      ) : null}

      {error ? (
        <p id={errorId} className={styles.error} role="status" aria-live="polite">
          {error}
        </p>
      ) : null}
    </div>
  );
}
