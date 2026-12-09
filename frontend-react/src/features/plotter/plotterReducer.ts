import type { Schedule } from '../../api/schemas/schedule';
import {
  clearBlockOverride,
  setBlockOverride,
  setBlockSelected,
  type BatchDefaults,
  type BlockStyleOverrides,
  type PlotterBlock,
  type StyleKey,
} from '../../lib/plotterModel';
import { formatTimeWire, fromMinutes } from '../../lib/time';

export interface PlotterState {
  scheduleId: string | null;
  scheduleName: string;
  blocks: PlotterBlock[];
  selectedIds: Set<string>;
  batchDefaults: BatchDefaults;
  editingId: string | null;
  dirty: boolean;
}

export type PlotterAction =
  | { type: 'LOAD_SCHEDULE'; schedule: Schedule }
  | { type: 'SELECT_BLOCK'; id: string; selected: boolean }
  | { type: 'OPEN_EDITOR'; id: string | null }
  | { type: 'MOVE_BLOCK_TIME'; id: string; startMinutes: number; endMinutes: number }
  | { type: 'UPDATE_OVERRIDE'; id: string; patch: BlockStyleOverrides }
  | { type: 'CLEAR_OVERRIDE'; id: string; field?: StyleKey }
  | { type: 'DELETE_BLOCK'; id: string }
  | { type: 'MARK_SAVED' };

export const initialPlotterState: PlotterState = {
  scheduleId: null,
  scheduleName: 'Weekly Timetable',
  blocks: [],
  selectedIds: new Set<string>(),
  batchDefaults: { color: '#f2e8fa', fontColor: '#2a1245', fontFamily: 'system' },
  editingId: null,
  dirty: false,
};

export function plotterReducer(state: PlotterState, action: PlotterAction): PlotterState {
  switch (action.type) {
    case 'LOAD_SCHEDULE': {
      const blocks: PlotterBlock[] = (action.schedule.blocks ?? []).map((b, idx) => ({
        id: String(b.id ?? `blk-${String(idx)}`),
        title: b.title ?? 'Untitled',
        description: b.description ?? '',
        notes: b.notes ?? '',
        weekdays: b.weekdays ?? [],
        start_time: b.start_time ?? '09:00',
        end_time: b.end_time ?? '10:00',
        modality: b.modality ?? 'onsite',
      }));
      return {
        ...state,
        scheduleId: String(action.schedule.id),
        scheduleName: action.schedule.name,
        blocks,
        selectedIds: new Set<string>(),
        editingId: null,
        dirty: false,
      };
    }
    case 'SELECT_BLOCK':
      return {
        ...state,
        selectedIds: setBlockSelected(state.selectedIds, action.id, action.selected),
      };
    case 'OPEN_EDITOR':
      return { ...state, editingId: action.id };
    case 'MOVE_BLOCK_TIME': {
      const clampedStart = Math.max(0, Math.min(23 * 60 + 45, action.startMinutes));
      const clampedEnd = Math.max(clampedStart + 15, Math.min(24 * 60 - 1, action.endMinutes));
      const startWire = formatTimeWire(fromMinutes(clampedStart));
      const endWire = formatTimeWire(fromMinutes(clampedEnd));
      return {
        ...state,
        blocks: state.blocks.map((b) =>
          b.id === action.id ? { ...b, start_time: startWire, end_time: endWire } : b,
        ),
        dirty: true,
      };
    }
    case 'UPDATE_OVERRIDE':
      return {
        ...state,
        blocks: setBlockOverride(state.blocks, action.id, action.patch, state.batchDefaults),
        dirty: true,
      };
    case 'CLEAR_OVERRIDE':
      return {
        ...state,
        blocks: clearBlockOverride(state.blocks, action.id, action.field),
        dirty: true,
      };
    case 'DELETE_BLOCK':
      return {
        ...state,
        blocks: state.blocks.filter((b) => b.id !== action.id),
        editingId: state.editingId === action.id ? null : state.editingId,
        dirty: true,
      };
    case 'MARK_SAVED':
      return { ...state, dirty: false };
    default:
      return state;
  }
}
