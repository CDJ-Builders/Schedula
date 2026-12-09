import { describe, expect, it } from 'vitest';
import { builderReducer, initialBuilderState } from './builderReducer';

describe('builderReducer', () => {
  it('adds, removes, and marks saved cleanly', () => {
    const withBlock = builderReducer(initialBuilderState, {
      type: 'ADD_BLOCKS',
      blocks: [{ title: 'Math', weekdays: ['Monday'], start_time: '08:00', end_time: '09:00' }],
    });
    expect(withBlock.blocks).toHaveLength(1);
    expect(withBlock.dirty).toBe(true);

    const saved = builderReducer(withBlock, { type: 'MARK_SAVED', scheduleId: '42' });
    expect(saved.scheduleId).toBe('42');
    expect(saved.dirty).toBe(false);

    const removed = builderReducer(saved, { type: 'REMOVE_BLOCK', index: 0 });
    expect(removed.blocks).toHaveLength(0);
    expect(removed.dirty).toBe(true);
  });
});
