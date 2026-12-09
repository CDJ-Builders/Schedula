import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { Input } from '../../components/ui/Input';
import { INPUT_LIMITS } from '../../lib/inputLimits';
import {
  resolveBlockStyle,
  type BatchDefaults,
  type BlockStyleOverrides,
  type PlotterBlock,
} from '../../lib/plotterModel';
import styles from '../shared/Features.module.css';

export interface BlockEditorModalProps {
  block: PlotterBlock | null;
  batchDefaults: BatchDefaults;
  onClose: () => void;
  onSaveOverride: (id: string, patch: BlockStyleOverrides) => void;
  onResetOverrides: (id: string) => void;
  onDelete: (id: string) => void;
}

export function BlockEditorModal({
  block,
  batchDefaults,
  onClose,
  onSaveOverride,
  onResetOverrides,
  onDelete,
}: BlockEditorModalProps) {
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('#f2e8fa');
  const [fontColor, setFontColor] = useState('#2a1245');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!block) return;
    const resolved = resolveBlockStyle(block, batchDefaults);
    setTitle(resolved.title);
    setColor(resolved.color ?? '#f2e8fa');
    setFontColor(resolved.fontColor ?? '#2a1245');
    setNotes(resolved.notes);
  }, [block, batchDefaults]);

  if (!block?.id) return null;
  const blockId = block.id;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Edit Block Style & Details"
    >
      <form
        className={styles.formStack}
        onSubmit={(e) => {
          e.preventDefault();
          onSaveOverride(blockId, { title, color, fontColor, notes });
          onClose();
        }}
      >
        <Input
          label="Title"
          maxLength={INPUT_LIMITS.courseTitle}
          value={title}
          onValueChange={setTitle}
        />
        <div className={styles.grid2}>
          <label className={styles.formStack}>
            <span style={{ fontSize: '14px', fontWeight: 700 }}>Block Color</span>
            <input
              type="color"
              value={color}
              onChange={(e) => {
                setColor(e.target.value);
              }}
            />
          </label>
          <label className={styles.formStack}>
            <span style={{ fontSize: '14px', fontWeight: 700 }}>Text Color</span>
            <input
              type="color"
              value={fontColor}
              onChange={(e) => {
                setFontColor(e.target.value);
              }}
            />
          </label>
        </div>
        <Input label="Notes" maxLength={200} value={notes} onValueChange={setNotes} />

        <div className={styles.rowActions} style={{ justifyContent: 'space-between' }}>
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              onDelete(blockId);
            }}
          >
            Delete Block
          </Button>
          <div className={styles.rowActions}>
            <Button
              size="sm"
              onClick={() => {
                onResetOverrides(blockId);
                onClose();
              }}
            >
              Reset Styles
            </Button>
            <Button type="submit" size="sm" variant="primary">
              Apply
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
