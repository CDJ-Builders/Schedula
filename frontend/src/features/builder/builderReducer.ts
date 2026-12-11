import type { CourseBlock, Schedule } from '../../api/schemas/schedule';

export interface BuilderDraftState {
  scheduleId: string | null;
  name: string;
  blocks: CourseBlock[];
  dirty: boolean;
}

export type BuilderAction =
  | { type: 'LOAD_SCHEDULE'; schedule: Schedule }
  | { type: 'NEW_SCHEDULE' }
  | { type: 'SET_NAME'; name: string }
  | { type: 'ADD_BLOCKS'; blocks: CourseBlock[] }
  | { type: 'REMOVE_BLOCK'; index: number }
  | { type: 'MARK_SAVED'; scheduleId: string };

export const initialBuilderState: BuilderDraftState = {
  scheduleId: null,
  name: 'My Weekly Schedule',
  blocks: [],
  dirty: false,
};

export function builderReducer(
  state: BuilderDraftState,
  action: BuilderAction,
): BuilderDraftState {
  switch (action.type) {
    case 'LOAD_SCHEDULE':
      return {
        scheduleId: String(action.schedule.id),
        name: action.schedule.name,
        blocks: action.schedule.blocks ?? [],
        dirty: false,
      };
    case 'NEW_SCHEDULE':
      return { ...initialBuilderState };
    case 'SET_NAME':
      return { ...state, name: action.name, dirty: true };
    case 'ADD_BLOCKS':
      return { ...state, blocks: [...state.blocks, ...action.blocks], dirty: true };
    case 'REMOVE_BLOCK':
      return {
        ...state,
        blocks: state.blocks.filter((_, idx) => idx !== action.index),
        dirty: true,
      };
    case 'MARK_SAVED':
      return { ...state, scheduleId: action.scheduleId, dirty: false };
    default:
      return state;
  }
}
