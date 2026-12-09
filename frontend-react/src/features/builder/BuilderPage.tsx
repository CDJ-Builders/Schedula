import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useReducer, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { queryKeys } from '../../api/keys';
import { schedulesApi } from '../../api/schedules.api';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dropdown } from '../../components/ui/Dropdown';
import { Input } from '../../components/ui/Input';
import { Toast } from '../../components/ui/Toast';
import { excelExporter } from '../../lib/exporters/excelExporter';
import { INPUT_LIMITS } from '../../lib/inputLimits';
import { formatTimeDisplay } from '../../lib/time';
import { AuthenticatedShell } from '../shared/AuthenticatedShell';
import styles from '../shared/Features.module.css';
import { builderReducer, initialBuilderState } from './builderReducer';
import { CourseForm } from './CourseForm';
import { QuickAddModal } from './QuickAddModal';
import { RecommendationPanel } from './RecommendationPanel';

export function BuilderPage() {
  useDocumentTitle('Schedule Builder — Schedula', true);
  const [searchParams] = useSearchParams();
  const requestedId = searchParams.get('schedule');
  const queryClient = useQueryClient();

  const [draft, dispatch] = useReducer(builderReducer, initialBuilderState);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const schedulesQuery = useQuery({
    queryKey: queryKeys.schedules('full'),
    queryFn: ({ signal }) => schedulesApi.list('full', signal),
  });

  const schedules = useMemo(() => schedulesQuery.data ?? [], [schedulesQuery.data]);

  useEffect(() => {
    if (schedules.length === 0 || draft.scheduleId !== null) return;
    const match = requestedId
      ? schedules.find((s) => String(s.id) === requestedId)
      : schedules[0];
    if (match) {
      dispatch({ type: 'LOAD_SCHEDULE', schedule: match });
    }
  }, [schedules, requestedId, draft.scheduleId]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = { name: draft.name.trim() || 'Untitled Schedule', blocks: draft.blocks };
      if (draft.scheduleId) {
        return schedulesApi.update(draft.scheduleId, payload);
      }
      return schedulesApi.create(payload);
    },
    onSuccess: async (saved) => {
      dispatch({ type: 'MARK_SAVED', scheduleId: String(saved.id) });
      await queryClient.invalidateQueries({ queryKey: ['schedules'] });
      setStatusMsg('Schedule saved.');
    },
  });

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      await excelExporter.export(
        { id: draft.scheduleId ?? 'draft', name: draft.name, blocks: draft.blocks },
        { filename: `${draft.name || 'schedule'}.xlsx` },
      );
      setStatusMsg('Excel file exported.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <AuthenticatedShell>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Schedule Builder</h1>
          <p className={styles.pageSubtitle}>
            Build weekly blocks, parse natural language with Quick Add, or run Smart Schedule.
          </p>
        </div>
        <div className={styles.rowActions}>
          <Button
            size="sm"
            onClick={() => {
              setQuickAddOpen(true);
            }}
          >
            Quick Add (NLP)
          </Button>
          <Button
            size="sm"
            disabled={exporting || draft.blocks.length === 0}
            onClick={() => {
              void handleExportExcel();
            }}
          >
            {exporting ? 'Exporting...' : 'Export Excel'}
          </Button>
          <Button
            size="sm"
            variant="success"
            disabled={saveMutation.isPending}
            onClick={() => {
              saveMutation.mutate();
            }}
          >
            {saveMutation.isPending ? 'Saving...' : draft.dirty ? 'Save Changes*' : 'Save Schedule'}
          </Button>
        </div>
      </div>

      {statusMsg ? (
        <div style={{ marginBottom: '16px' }}>
          <Toast kind="success" message={statusMsg} onDismiss={() => { setStatusMsg(null); }} />
        </div>
      ) : null}

      <div className={styles.grid2}>
        <Card surface="raised">
          <div className={styles.formStack}>
            {schedules.length > 0 ? (
              <Dropdown
                label="Active Schedule"
                value={draft.scheduleId ?? ''}
                onValueChange={(id) => {
                  const found = schedules.find((s) => String(s.id) === id);
                  if (found) dispatch({ type: 'LOAD_SCHEDULE', schedule: found });
                }}
                options={schedules.map((s) => ({ value: String(s.id), label: s.name }))}
              />
            ) : null}
            <Input
              label="Schedule Name"
              maxLength={INPUT_LIMITS.scheduleName}
              value={draft.name}
              onValueChange={(name) => {
                dispatch({ type: 'SET_NAME', name });
              }}
            />
            <CourseForm
              onAddBlock={(block) => {
                dispatch({ type: 'ADD_BLOCKS', blocks: [block] });
              }}
            />
          </div>
        </Card>

        <div className={styles.formStack}>
          <Card>
            <h2>Schedule Blocks ({String(draft.blocks.length)})</h2>
            {draft.blocks.length === 0 ? (
              <p className={styles.muted}>No blocks added yet.</p>
            ) : (
              <div className={styles.listStack}>
                {draft.blocks.map((blk, idx) => (
                  <div key={String(blk.id ?? idx)} className={styles.blockItem}>
                    <div>
                      <strong>{blk.title ?? 'Untitled'}</strong>
                      <div className={styles.muted}>
                        {(blk.weekdays ?? []).join(', ')} &middot;{' '}
                        {formatTimeDisplay(blk.start_time)} &ndash; {formatTimeDisplay(blk.end_time)}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="danger"
                      aria-label={`Remove ${blk.title ?? 'block'}`}
                      onClick={() => {
                        dispatch({ type: 'REMOVE_BLOCK', index: idx });
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <RecommendationPanel scheduleId={draft.scheduleId} />
        </div>
      </div>

      <QuickAddModal
        open={quickAddOpen}
        onOpenChange={setQuickAddOpen}
        onAddBlocks={(blocks) => {
          dispatch({ type: 'ADD_BLOCKS', blocks });
          setStatusMsg(`Added ${String(blocks.length)} block(s) via Quick Add.`);
        }}
      />
    </AuthenticatedShell>
  );
}
