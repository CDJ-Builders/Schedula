import { useState, type RefObject } from 'react';
import type { Schedule } from '../../api/schemas/schedule';
import { Button } from '../../components/ui/Button';
import { Toast } from '../../components/ui/Toast';
import { excelExporter } from '../../lib/exporters/excelExporter';
import { imageExporter } from '../../lib/exporters/imageExporter';
import styles from '../shared/Features.module.css';

export interface ExportToolbarProps {
  schedule: Schedule;
  gridRef: RefObject<HTMLDivElement | null>;
}

export function ExportToolbar({ schedule, gridRef }: ExportToolbarProps) {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runExport = async (kind: 'excel' | 'image') => {
    setPending(kind);
    setError(null);
    try {
      if (kind === 'excel') {
        await excelExporter.export(schedule, {
          filename: `${schedule.name || 'schedule'}.xlsx`,
        });
      } else {
        await imageExporter.export(schedule, {
          element: gridRef.current,
          filename: `${schedule.name || 'schedule'}.png`,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setPending(null);
    }
  };

  return (
    <div className={styles.rowActions}>
      {error ? <Toast kind="error" message={error} onDismiss={() => { setError(null); }} /> : null}
      <Button
        size="sm"
        disabled={pending !== null}
        onClick={() => {
          void runExport('image');
        }}
      >
        {pending === 'image' ? 'Exporting PNG...' : 'Export PNG'}
      </Button>
      <Button
        size="sm"
        disabled={pending !== null}
        onClick={() => {
          void runExport('excel');
        }}
      >
        {pending === 'excel' ? 'Exporting Excel...' : 'Export Excel'}
      </Button>
    </div>
  );
}
