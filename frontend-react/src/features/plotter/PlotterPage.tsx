import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { queryKeys } from '../../api/keys';
import { schedulesApi } from '../../api/schedules.api';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { Dropdown } from '../../components/ui/Dropdown';
import { Toast } from '../../components/ui/Toast';
import { blocksOverlap, getTimelineStartMinutes } from '../../lib/plotterModel';
import { formatTimeDisplay, formatTimeWire, fromMinutes } from '../../lib/time';
import { AuthenticatedShell } from '../shared/AuthenticatedShell';
import styles from '../shared/Features.module.css';
import { BlockEditorModal } from './BlockEditorModal';
import { ExportToolbar } from './ExportToolbar';
import plotterStyles from './Plotter.module.css';
import { initialPlotterState, plotterReducer } from './plotterReducer';
import { TimeBlock } from './TimeBlock';

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

const PX_PER_MINUTE = 0.8;
const TIMELINE_END = 22 * 60;

export function PlotterPage() {
  useDocumentTitle('Timetable Plotter — Schedula', true);
  const [searchParams] = useSearchParams();
  const requestedId = searchParams.get('schedule');
  const queryClient = useQueryClient();
  const gridRef = useRef<HTMLDivElement>(null);

  const [state, dispatch] = useReducer(plotterReducer, initialPlotterState);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const schedulesQuery = useQuery({
    queryKey: queryKeys.schedules('full'),
    queryFn: ({ signal }) => schedulesApi.list('full', signal),
  });

  const schedules = useMemo(() => schedulesQuery.data ?? [], [schedulesQuery.data]);

  useEffect(() => {
    if (schedules.length === 0 || state.scheduleId !== null) return;
    const match = requestedId
      ? schedules.find((s) => String(s.id) === requestedId)
      : schedules[0];
    if (match) {
      dispatch({ type: 'LOAD_SCHEDULE', schedule: match });
    }
  }, [schedules, requestedId, state.scheduleId]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!state.scheduleId) return null;
      return schedulesApi.update(state.scheduleId, {
        name: state.scheduleName,
        blocks: state.blocks,
      });
    },
    onSuccess: async () => {
      dispatch({ type: 'MARK_SAVED' });
      await queryClient.invalidateQueries({ queryKey: ['schedules'] });
      setSavedMsg('Timetable saved.');
    },
  });

  const timelineStart = useMemo(() => getTimelineStartMinutes(state.blocks), [state.blocks]);
  const totalHeight = (TIMELINE_END - timelineStart) * PX_PER_MINUTE;

  const hours = useMemo(() => {
    const list: number[] = [];
    for (let m = timelineStart; m < TIMELINE_END; m += 60) {
      list.push(m);
    }
    return list;
  }, [timelineStart]);

  const conflictIds = useMemo(() => {
    const ids = new Set<string>();
    for (let i = 0; i < state.blocks.length; i += 1) {
      const a = state.blocks[i];
      if (!a) continue;
      for (let j = i + 1; j < state.blocks.length; j += 1) {
        const b = state.blocks[j];
        if (!b) continue;
        if (blocksOverlap(a, b)) {
          if (a.id) ids.add(a.id);
          if (b.id) ids.add(b.id);
        }
      }
    }
    return ids;
  }, [state.blocks]);

  const handleSelect = useCallback((id: string) => {
    dispatch({ type: 'SELECT_BLOCK', id, selected: true });
  }, []);

  const handleOpenEditor = useCallback((id: string) => {
    dispatch({ type: 'OPEN_EDITOR', id });
  }, []);

  const handleMoveTime = useCallback((id: string, startMinutes: number, endMinutes: number) => {
    dispatch({ type: 'MOVE_BLOCK_TIME', id, startMinutes, endMinutes });
  }, []);

  const editingBlock = state.blocks.find((b) => b.id === state.editingId) ?? null;

  return (
    <AuthenticatedShell>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Timetable Plotter</h1>
          <p className={styles.pageSubtitle}>
            Drag or use arrow keys to adjust blocks; press Enter to customize styles.
          </p>
        </div>
        <div className={styles.rowActions}>
          {schedules.length > 0 ? (
            <Dropdown
              label="Schedule"
              value={state.scheduleId ?? ''}
              onValueChange={(id) => {
                const found = schedules.find((s) => String(s.id) === id);
                if (found) dispatch({ type: 'LOAD_SCHEDULE', schedule: found });
              }}
              options={schedules.map((s) => ({ value: String(s.id), label: s.name }))}
            />
          ) : null}
          <ExportToolbar
            schedule={{
              id: state.scheduleId ?? 'draft',
              name: state.scheduleName,
              blocks: state.blocks,
            }}
            gridRef={gridRef}
          />
          <Button
            size="sm"
            variant="success"
            disabled={!state.scheduleId || saveMutation.isPending}
            onClick={() => {
              saveMutation.mutate();
            }}
          >
            {saveMutation.isPending ? 'Saving...' : state.dirty ? 'Save Changes*' : 'Saved'}
          </Button>
        </div>
      </div>

      {savedMsg ? (
        <div style={{ marginBottom: '12px' }}>
          <Toast kind="success" message={savedMsg} onDismiss={() => { setSavedMsg(null); }} />
        </div>
      ) : null}

      <div aria-live="polite">
        {conflictIds.size > 0 ? (
          <div className={plotterStyles.conflictBanner} role="status">
            Conflict detected: {String(conflictIds.size)} block(s) overlap on the same weekday.
          </div>
        ) : null}
      </div>

      <div className={plotterStyles.gridWrap} ref={gridRef}>
        <div className={plotterStyles.grid}>
          <div className={plotterStyles.dayHeader}>Time</div>
          {DAYS.map((day) => (
            <div key={day} className={plotterStyles.dayHeader}>
              {day}
            </div>
          ))}

          <div className={plotterStyles.timeAxis}>
            {hours.map((m) => (
              <div key={m} className={plotterStyles.timeTick}>
                {formatTimeDisplay(formatTimeWire(fromMinutes(m)))}
              </div>
            ))}
          </div>

          {DAYS.map((day) => (
            <div
              key={day}
              className={plotterStyles.dayColumn}
              style={{ height: `${String(totalHeight)}px` }}
            >
              {state.blocks
                .filter((b) => (b.weekdays ?? []).includes(day))
                .map((block) => (
                  <TimeBlock
                    key={block.id}
                    block={block}
                    batchDefaults={state.batchDefaults}
                    timelineStartMinutes={timelineStart}
                    pxPerMinute={PX_PER_MINUTE}
                    selected={Boolean(block.id && state.selectedIds.has(block.id))}
                    hasConflict={Boolean(block.id && conflictIds.has(block.id))}
                    onSelect={handleSelect}
                    onOpenEditor={handleOpenEditor}
                    onMoveTime={handleMoveTime}
                  />
                ))}
            </div>
          ))}
        </div>
      </div>

      <BlockEditorModal
        block={editingBlock}
        batchDefaults={state.batchDefaults}
        onClose={() => {
          dispatch({ type: 'OPEN_EDITOR', id: null });
        }}
        onSaveOverride={(id, patch) => {
          dispatch({ type: 'UPDATE_OVERRIDE', id, patch });
        }}
        onResetOverrides={(id) => {
          dispatch({ type: 'CLEAR_OVERRIDE', id });
        }}
        onDelete={(id) => {
          dispatch({ type: 'DELETE_BLOCK', id });
        }}
      />
    </AuthenticatedShell>
  );
}
