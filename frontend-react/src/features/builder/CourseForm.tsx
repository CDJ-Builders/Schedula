import { useState } from 'react';
import type { CourseBlock } from '../../api/schemas/schedule';
import { Button } from '../../components/ui/Button';
import { Dropdown } from '../../components/ui/Dropdown';
import { Input } from '../../components/ui/Input';
import { TimePicker } from '../../components/ui/TimePicker';
import { Toast } from '../../components/ui/Toast';
import { INPUT_LIMITS } from '../../lib/inputLimits';
import { parseTimeWire, toMinutes } from '../../lib/time';
import styles from '../shared/Features.module.css';

const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export interface CourseFormProps {
  onAddBlock: (block: CourseBlock) => void;
}

export function CourseForm({ onAddBlock }: CourseFormProps) {
  const [title, setTitle] = useState('');
  const [weekdays, setWeekdays] = useState<string[]>(['Monday']);
  const [startTime, setStartTime] = useState<string | null>('09:00');
  const [endTime, setEndTime] = useState<string | null>('10:30');
  const [modality, setModality] = useState('onsite');
  const [room, setRoom] = useState('');
  const [error, setError] = useState<string | null>(null);

  const toggleDay = (day: string) => {
    setWeekdays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleSubmit = () => {
    setError(null);
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Course or block title is required.');
      return;
    }
    if (weekdays.length === 0) {
      setError('Select at least one weekday.');
      return;
    }
    const startParsed = parseTimeWire(startTime);
    const endParsed = parseTimeWire(endTime);
    if (!startParsed || !endParsed) {
      setError('Choose valid start and end times.');
      return;
    }
    if (toMinutes(endParsed.hours24, endParsed.minutes) <= toMinutes(startParsed.hours24, startParsed.minutes)) {
      setError('End time must be after start time.');
      return;
    }

    onAddBlock({
      id: `blk-${String(Date.now())}`,
      title: trimmed,
      weekdays,
      start_time: startTime ?? '09:00',
      end_time: endTime ?? '10:30',
      modality,
      room: room.trim() || null,
      description: room.trim(),
    });
    setTitle('');
    setRoom('');
  };

  return (
    <form
      className={styles.formStack}
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
    >
      {error ? <Toast kind="error" message={error} onDismiss={() => { setError(null); }} /> : null}
      <Input
        label="Course / Block Title"
        maxLength={INPUT_LIMITS.courseTitle}
        required
        value={title}
        onValueChange={(v) => {
          setTitle(v);
        }}
      />

      <div>
        <span style={{ display: 'block', fontSize: '14px', fontWeight: 700, marginBottom: '6px' }}>
          Weekdays
        </span>
        <div className={styles.weekdayPills} role="group" aria-label="Weekdays">
          {WEEKDAYS.map((day) => {
            const active = weekdays.includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={active}
                className={[styles.weekdayBtn, active ? styles.weekdayBtnActive : '']
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => {
                  toggleDay(day);
                }}
              >
                {day.slice(0, 3)}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.grid2}>
        <TimePicker label="Start Time" value={startTime} onChange={setStartTime} />
        <TimePicker label="End Time" value={endTime} onChange={setEndTime} />
      </div>

      <div className={styles.grid2}>
        <Dropdown
          label="Modality"
          value={modality}
          onValueChange={setModality}
          options={[
            { value: 'onsite', label: 'Onsite' },
            { value: 'online', label: 'Online' },
          ]}
        />
        <Input
          label="Room / Location (optional)"
          maxLength={INPUT_LIMITS.room}
          value={room}
          onValueChange={(v) => {
            setRoom(v);
          }}
        />
      </div>

      <Button type="submit" variant="primary">
        + Add Block
      </Button>
    </form>
  );
}
