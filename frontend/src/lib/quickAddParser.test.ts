import { describe, expect, it } from 'vitest';
import { QUICK_ADD_EXAMPLES } from './quickAddExamples';
import { parseQuickAdd, parseTimeRange } from './quickAddParser';

const FIXED_NOW = new Date(2026, 11, 1, 9, 0); // Tuesday 2026-12-01

function valueFor(result: Awaited<ReturnType<typeof parseQuickAdd>>, key: string): unknown {
  if (key === 'weekdays') {
    if (result.intent === 'block') return result.blocks?.flatMap((b) => b.weekdays);
    if (Array.isArray(result.weekdays)) return result.weekdays;
    return result.when.weekdays;
  }
  if (key === 'date' || key === 'timeOfDay') return result.when[key];
  if (key === 'title') return result.intent === 'block' ? result.blocks?.[0]?.title : result.title;
  if (key === 'start_time' || key === 'end_time') {
    return result.intent === 'block' ? result.blocks?.[0]?.[key] : undefined;
  }
  return (result as unknown as Record<string, unknown>)[key];
}

describe('quickAddParser', () => {
  it('parses all shared regression examples accurately', async () => {
    for (const ex of QUICK_ADD_EXAMPLES) {
      const actual = await parseQuickAdd(ex.text, { now: FIXED_NOW });
      for (const [k, expected] of Object.entries(ex.expect)) {
        expect(valueFor(actual, k), `${ex.text} (${k})`).toEqual(expected);
      }
    }
  });

  it('parses multi-day class with room and instructor details', async () => {
    const result = await parseQuickAdd('CS321 Mon/Wed 1-2:30pm rm 402 Sir Reyes', { now: FIXED_NOW });
    expect(result.intent).toBe('block');
    expect(result.blocks).toHaveLength(2);
    expect(result.blocks?.map((b) => b.weekdays[0])).toEqual(['Monday', 'Wednesday']);
    expect(result.blocks?.[0]?.description).toBe('rm 402 · Sir Reyes');
  });

  it('recognizes supported time range forms', () => {
    const cases: Array<[string, string, string]> = [
      ['8 to 10', '08:00', '10:00'],
      ['from 8am till 10am', '08:00', '10:00'],
      ['13:00-14:30', '13:00', '14:30'],
      ['noon to 1:30pm', '12:00', '13:30'],
      ['12nn-1pm', '12:00', '13:00'],
      ['midnight to 1am', '00:00', '01:00'],
    ];
    for (const [input, start, end] of cases) {
      const parsed = parseTimeRange(input);
      expect(parsed, input).not.toBeNull();
      expect(parsed?.start_time).toBe(start);
      expect(parsed?.end_time).toBe(end);
    }
  });
});
