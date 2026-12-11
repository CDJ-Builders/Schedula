import { describe, expect, it } from 'vitest';
import { initialPlotterState, plotterReducer } from './plotterReducer';

describe('plotterReducer', () => {
  it('loads schedule, moves block time with clamping, and deletes block', () => {
    const loaded = plotterReducer(initialPlotterState, {
      type: 'LOAD_SCHEDULE',
      schedule: {
        id: 10,
        name: 'Fall',
        blocks: [
          {
            id: 'b1',
            title: 'CS321',
            weekdays: ['Monday'],
            start_time: '09:00',
            end_time: '10:30',
          },
        ],
      },
    });
    expect(loaded.scheduleId).toBe('10');
    expect(loaded.blocks).toHaveLength(1);

    const moved = plotterReducer(loaded, {
      type: 'MOVE_BLOCK_TIME',
      id: 'b1',
      startMinutes: 600,
      endMinutes: 690,
    });
    expect(moved.blocks[0]?.start_time).toBe('10:00');
    expect(moved.blocks[0]?.end_time).toBe('11:30');
    expect(moved.dirty).toBe(true);

    const deleted = plotterReducer(moved, { type: 'DELETE_BLOCK', id: 'b1' });
    expect(deleted.blocks).toHaveLength(0);
  });
});
