import { memo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  parseClockMinutes,
  resolveBlockStyle,
  type BatchDefaults,
  type PlotterBlock,
} from '../../lib/plotterModel';
import { formatTimeDisplay } from '../../lib/time';
import styles from './Plotter.module.css';

export interface TimeBlockProps {
  block: PlotterBlock;
  batchDefaults: BatchDefaults;
  timelineStartMinutes: number;
  pxPerMinute: number;
  selected: boolean;
  hasConflict: boolean;
  onSelect: (id: string) => void;
  onOpenEditor: (id: string) => void;
  onMoveTime: (id: string, startMinutes: number, endMinutes: number) => void;
}

export const TimeBlock = memo(function TimeBlock({
  block,
  batchDefaults,
  timelineStartMinutes,
  pxPerMinute,
  selected,
  hasConflict,
  onSelect,
  onOpenEditor,
  onMoveTime,
}: TimeBlockProps) {
  const id = block.id ?? '';
  const startMins = parseClockMinutes(block.start_time) ?? 9 * 60;
  const endMins = parseClockMinutes(block.end_time) ?? 10 * 60;
  const resolved = resolveBlockStyle(block, batchDefaults);

  const [dragDeltaMins, setDragDeltaMins] = useState(0);
  const [resizeDeltaMins, setResizeDeltaMins] = useState(0);
  const rafRef = useRef<number | null>(null);
  const dragOriginY = useRef<number | null>(null);
  const dragMode = useRef<'move' | 'resize' | null>(null);

  const previewStart = startMins + dragDeltaMins;
  const previewEnd = Math.max(previewStart + 15, endMins + dragDeltaMins + resizeDeltaMins);
  const topPx = Math.max(0, (previewStart - timelineStartMinutes) * pxPerMinute);
  const heightPx = Math.max(24, (previewEnd - previewStart) * pxPerMinute);

  const snap15 = (deltaPx: number) => Math.round(deltaPx / pxPerMinute / 15) * 15;

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>, mode: 'move' | 'resize') => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginY.current = e.clientY;
    dragMode.current = mode;
    onSelect(id);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragOriginY.current === null || !dragMode.current) return;
    const deltaPx = e.clientY - dragOriginY.current;
    const snapped = snap15(deltaPx);
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (dragMode.current === 'move') {
        setDragDeltaMins(snapped);
      } else {
        setResizeDeltaMins(snapped);
      }
    });
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragOriginY.current === null || !dragMode.current) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    const deltaPx = e.clientY - dragOriginY.current;
    const snapped = snap15(deltaPx);
    if (snapped !== 0) {
      if (dragMode.current === 'move') {
        onMoveTime(id, startMins + snapped, endMins + snapped);
      } else {
        onMoveTime(id, startMins, Math.max(startMins + 15, endMins + snapped));
      }
    }
    dragOriginY.current = null;
    dragMode.current = null;
    setDragDeltaMins(0);
    setResizeDeltaMins(0);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpenEditor(id);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (e.shiftKey) {
        onMoveTime(id, startMins, Math.max(startMins + 15, endMins - 15));
      } else {
        onMoveTime(id, startMins - 15, endMins - 15);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (e.shiftKey) {
        onMoveTime(id, startMins, endMins + 15);
      } else {
        onMoveTime(id, startMins + 15, endMins + 15);
      }
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${resolved.title}, ${formatTimeDisplay(block.start_time)} to ${formatTimeDisplay(block.end_time)}${hasConflict ? ', has conflict' : ''}`}
      className={[
        styles.block,
        selected ? styles.blockSelected : '',
        hasConflict ? styles.blockConflict : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        top: `${String(topPx)}px`,
        height: `${String(heightPx)}px`,
        backgroundColor: resolved.color,
        color: resolved.fontColor,
      }}
      onClick={() => {
        onSelect(id);
      }}
      onDoubleClick={() => {
        onOpenEditor(id);
      }}
      onKeyDown={handleKeyDown}
      onPointerDown={(e) => {
        handlePointerDown(e, 'move');
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <strong>{resolved.title}</strong>
      <div>
        {formatTimeDisplay(block.start_time)} &ndash; {formatTimeDisplay(block.end_time)}
      </div>
      {hasConflict ? <span className={styles.conflictTag}>Conflict</span> : null}
      <div
        className={styles.resizeHandle}
        aria-hidden="true"
        onPointerDown={(e) => {
          handlePointerDown(e, 'resize');
        }}
      />
    </div>
  );
});
