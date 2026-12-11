import { useEffect, useMemo, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Dropdown } from '../../components/ui/Dropdown';
import { Input } from '../../components/ui/Input';
import { storage } from '../../lib/storage';
import { formatTimeDisplay } from '../../lib/time';
import styles from './LandingPage.module.css';

interface DemoBlock {
  id: string;
  title: string;
  day: number;
  start: number;
  end: number;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday'] as const;

const SAMPLE_BLOCKS: DemoBlock[] = [
  { id: 'b1', title: 'Machine Learning', day: 0, start: 540, end: 630 },
  { id: 'b2', title: 'Capstone Team Sync', day: 0, start: 600, end: 690 },
  { id: 'b3', title: 'Lunch Break', day: 0, start: 720, end: 780 },
  { id: 'b4', title: 'Database Systems', day: 1, start: 540, end: 630 },
  { id: 'b5', title: 'Discrete Math', day: 1, start: 660, end: 750 },
  { id: 'b6', title: 'Software Engineering', day: 2, start: 600, end: 690 },
];

function minsToWire(mins: number): string {
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}`;
}

function loadDemoBlocks(): DemoBlock[] {
  const raw = storage.getDemoState();
  if (!raw) return SAMPLE_BLOCKS;
  try {
    const parsed = JSON.parse(raw) as { blocks?: unknown };
    if (Array.isArray(parsed.blocks)) {
      return parsed.blocks.filter(
        (b): b is DemoBlock =>
          Boolean(b) &&
          typeof b === 'object' &&
          typeof (b as DemoBlock).id === 'string' &&
          typeof (b as DemoBlock).title === 'string' &&
          typeof (b as DemoBlock).day === 'number' &&
          typeof (b as DemoBlock).start === 'number' &&
          typeof (b as DemoBlock).end === 'number',
      );
    }
  } catch {
    // Ignore malformed local demo state
  }
  return SAMPLE_BLOCKS;
}

export function DemoIsland() {
  const [blocks, setBlocks] = useState<DemoBlock[]>(loadDemoBlocks);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [day, setDay] = useState('0');
  const [startHour, setStartHour] = useState('9');

  useEffect(() => {
    storage.setDemoState(JSON.stringify({ version: 2, blocks }));
  }, [blocks]);

  const conflictingIds = useMemo(() => {
    const ids = new Set<string>();
    for (let i = 0; i < blocks.length; i += 1) {
      const a = blocks[i];
      if (!a) continue;
      for (let j = i + 1; j < blocks.length; j += 1) {
        const b = blocks[j];
        if (!b || a.day !== b.day) continue;
        if (a.start < b.end && b.start < a.end) {
          ids.add(a.id);
          ids.add(b.id);
        }
      }
    }
    return ids;
  }, [blocks]);

  const handleAddBlock = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const startMins = Number(startHour) * 60;
    const newBlock: DemoBlock = {
      id: `demo-${String(Date.now())}`,
      title: trimmed,
      day: Number(day),
      start: startMins,
      end: startMins + 60,
    };
    setBlocks((prev) => [...prev, newBlock]);
    setTitle('');
    setModalOpen(false);
  };

  return (
    <div>
      <div className={styles.demoHeader}>
        <div>
          <h2 className={styles.demoTitle} id="demo-title">
            Try the interactive mini-schedule
          </h2>
          <p className={styles.demoSubtitle}>
            Add or remove blocks to spot schedule conflicts in real time.
          </p>
        </div>
        <div className={styles.demoToolbar}>
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              setModalOpen(true);
            }}
          >
            + Add block
          </Button>
          <Button
            size="sm"
            onClick={() => {
              storage.clearDemoState();
              setBlocks(SAMPLE_BLOCKS);
            }}
          >
            Reset
          </Button>
          <span
            className={[
              styles.conflictBadge,
              conflictingIds.size > 0 ? styles.conflictBadgeAlert : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-live="polite"
          >
            {conflictingIds.size > 0
              ? `${String(conflictingIds.size)} Conflicting Blocks`
              : 'No Conflicts'}
          </span>
        </div>
      </div>

      <div className={styles.dayColumns}>
        {DAYS.map((dayName, dayIdx) => {
          const dayBlocks = blocks
            .filter((b) => b.day === dayIdx)
            .sort((a, b) => a.start - b.start);
          return (
            <div key={dayName} className={styles.dayCol}>
              <h3 className={styles.dayHeading}>{dayName}</h3>
              {dayBlocks.map((block) => (
                <div
                  key={block.id}
                  className={[
                    styles.demoBlock,
                    conflictingIds.has(block.id) ? styles.demoBlockConflict : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div>
                    <strong>{block.title}</strong>
                    <div>
                      {formatTimeDisplay(minsToWire(block.start))} &ndash;{' '}
                      {formatTimeDisplay(minsToWire(block.end))}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    aria-label={`Remove ${block.title}`}
                    onClick={() => {
                      setBlocks((prev) => prev.filter((item) => item.id !== block.id));
                    }}
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <p className={styles.demoNote}>Create an account to share and save your schedule!</p>

      <Dialog open={modalOpen} onOpenChange={setModalOpen} title="Add schedule block">
        <form
          style={{ display: 'grid', gap: '14px' }}
          onSubmit={(e) => {
            e.preventDefault();
            handleAddBlock();
          }}
        >
          <Input
            label="Title"
            maxLength={40}
            required
            value={title}
            onValueChange={(v) => {
              setTitle(v);
            }}
          />
          <Dropdown
            label="Day"
            value={day}
            onValueChange={setDay}
            options={DAYS.map((d, idx) => ({ value: String(idx), label: d }))}
          />
          <Dropdown
            label="Time (1 hour)"
            value={startHour}
            onValueChange={setStartHour}
            options={[7, 8, 9, 10, 11, 12, 13].map((h) => ({
              value: String(h),
              label: `${formatTimeDisplay(minsToWire(h * 60))} – ${formatTimeDisplay(minsToWire((h + 1) * 60))}`,
            }))}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <Button
              size="sm"
              onClick={() => {
                setModalOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" variant="primary" disabled={!title.trim()}>
              Add
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
