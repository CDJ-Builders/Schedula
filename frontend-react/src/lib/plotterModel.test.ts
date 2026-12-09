import { describe, expect, it } from 'vitest';
import {
  applyBatch,
  blocksOverlap,
  clearBlockOverride,
  getTimelineStartMinutes,
  resolveBlockStyle,
  setBlockOverride,
  setBlockSelected,
} from './plotterModel';

describe('plotterModel', () => {
  it('timeline keeps the 7 AM start unless a class begins earlier', () => {
    expect(
      getTimelineStartMinutes([
        { weekdays: ['Monday'], start_time: '08:30', end_time: '09:30' },
        { weekdays: ['Tuesday'], start_time: '07:00', end_time: '08:00' },
      ]),
    ).toBe(420);
    expect(
      getTimelineStartMinutes([{ weekdays: ['Monday'], start_time: '06:45', end_time: '08:00' }]),
    ).toBe(360);
  });

  it('timeline also expands for dated events before 7 AM', () => {
    const start = new Date(2026, 0, 1, 5, 35);
    const end = new Date(2026, 0, 1, 6, 20);
    expect(
      getTimelineStartMinutes([], [{ start_at: start.toISOString(), end_at: end.toISOString() }]),
    ).toBe(300);
  });

  it('resolveBlockStyle combines batch defaults, block fields, and overrides', () => {
    const style = resolveBlockStyle(
      { title: 'Math', notes: '', overrides: { title: 'Algebra', color: '#123456' } },
      { color: '#ffffff', fontColor: '#222222' },
    );
    expect(style).toEqual({
      color: '#123456',
      fontColor: '#222222',
      title: 'Algebra',
      description: '',
      notes: '',
      fontFamily: 'system',
      fontGradient: false,
      gradient: false,
    });
  });

  it('block selection can add and remove multiple IDs without mutating prior state', () => {
    const initial = new Set<string>();
    const oneSelected = setBlockSelected(initial, 'block-a', true);
    const twoSelected = setBlockSelected(oneSelected, 'block-b', true);
    const oneRemaining = setBlockSelected(twoSelected, 'block-a', false);

    expect([...initial]).toEqual([]);
    expect([...oneSelected]).toEqual(['block-a']);
    expect([...twoSelected]).toEqual(['block-a', 'block-b']);
    expect([...oneRemaining]).toEqual(['block-b']);
  });

  it('batch updates change defaults and preserve overrides unless overwrite is enabled', () => {
    const blocks = [{ id: 'a', title: 'A', overrides: { color: '#111111' } }, { id: 'b', title: 'B' }];
    const defaults = { color: '#ffffff', fontColor: '#000000' };
    const skipped = applyBatch(blocks, defaults, { color: '#abcdef' }, { skipOverridden: true });
    expect(skipped.batchDefaults.color).toBe('#abcdef');
    expect(skipped.blocks[0]?.overrides?.color).toBe('#111111');
    expect(skipped.blocks[1]?.overrides).toBeUndefined();
    const [b0, b1] = skipped.blocks;
    if (!b0 || !b1) throw new Error('Expected two blocks');
    expect(resolveBlockStyle(b0, skipped.batchDefaults).color).toBe('#111111');
    expect(resolveBlockStyle(b1, skipped.batchDefaults).color).toBe('#abcdef');

    const overwritten = applyBatch(
      blocks,
      defaults,
      { color: '#abcdef' },
      { skipOverridden: false },
    );
    expect(overwritten.batchDefaults.color).toBe('#abcdef');
    expect(overwritten.blocks[0]?.overrides).toBeUndefined();
  });

  it('per-field and all-field reset clear only requested overrides', () => {
    const blocks = [{ id: 'a', title: 'A', overrides: { color: '#111111', title: 'Custom' } }];
    const one = clearBlockOverride(blocks, 'a', 'color');
    expect(one[0]?.overrides).toEqual({ title: 'Custom' });
    const all = clearBlockOverride(one, 'a');
    expect(all[0]?.overrides).toBeUndefined();
  });

  it('setting an inherited value does not store a redundant override', () => {
    const defaults = { color: '#ffffff', fontColor: '#222222' };
    const blocks = setBlockOverride([{ id: 'a', title: 'A' }], 'a', { color: '#ffffff' }, defaults);
    expect(blocks[0]?.overrides).toBeUndefined();
  });

  it('detects overlaps accurately including boundaries and zero-length blocks', () => {
    const a = { weekdays: ['Monday'], start_time: '09:00', end_time: '10:00' };
    const adjacent = { weekdays: ['Monday'], start_time: '10:00', end_time: '11:00' };
    const overlapping = { weekdays: ['Monday'], start_time: '09:30', end_time: '10:30' };
    const otherDay = { weekdays: ['Tuesday'], start_time: '09:30', end_time: '10:30' };
    const zeroLen = { weekdays: ['Monday'], start_time: '09:30', end_time: '09:30' };

    expect(blocksOverlap(a, adjacent)).toBe(false);
    expect(blocksOverlap(a, overlapping)).toBe(true);
    expect(blocksOverlap(a, otherDay)).toBe(false);
    expect(blocksOverlap(a, zeroLen)).toBe(false);
  });
});
