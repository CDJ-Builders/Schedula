import { useState } from 'react';
import type { CourseBlock } from '../../api/schemas/schedule';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Input } from '../../components/ui/Input';
import { Toast } from '../../components/ui/Toast';
import { parseQuickAdd } from '../../lib/quickAddParser';
import styles from '../shared/Features.module.css';

export interface QuickAddModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddBlocks: (blocks: CourseBlock[]) => void;
}

export function QuickAddModal({ open, onOpenChange, onAddBlocks }: QuickAddModalProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);

  const handleParse = async () => {
    setError(null);
    setParsing(true);
    try {
      const result = await parseQuickAdd(text);
      if (result.intent === 'block' && result.blocks && result.blocks.length > 0) {
        onAddBlocks(
          result.blocks.map((b, idx) => ({
            id: `qa-${String(Date.now())}-${String(idx)}`,
            title: b.title,
            description: b.description,
            weekdays: b.weekdays,
            start_time: b.start_time,
            end_time: b.end_time,
            modality: b.modality,
          })),
        );
        setText('');
        onOpenChange(false);
      } else if (result.intent === 'error') {
        setError(result.message ?? 'Could not parse schedule request.');
      } else {
        setError(`Detected "${result.intent}" intent. Enter a weekly block with weekday and time range.`);
      }
    } finally {
      setParsing(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Quick Add"
      description="Type a natural-language class or meeting (e.g. CS321 Mon/Wed 1-2:30pm rm 402 Sir Reyes)."
    >
      <form
        className={styles.formStack}
        onSubmit={(e) => {
          e.preventDefault();
          void handleParse();
        }}
      >
        {error ? <Toast kind="error" message={error} onDismiss={() => { setError(null); }} /> : null}
        <Input
          label="Schedule Request"
          maxLength={240}
          required
          value={text}
          onValueChange={(v) => {
            setText(v);
          }}
        />
        <div className={styles.rowActions} style={{ justifyContent: 'flex-end' }}>
          <Button
            size="sm"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" variant="primary" disabled={parsing || !text.trim()}>
            {parsing ? 'Parsing...' : 'Parse & Add'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
