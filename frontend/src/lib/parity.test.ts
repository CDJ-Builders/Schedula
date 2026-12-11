import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { getTimelineStartMinutes, resolveBlockStyle } from './plotterModel';
import { QUICK_ADD_EXAMPLES } from './quickAddExamples';
import { parseQuickAddSync } from './quickAddParser';

const require = createRequire(import.meta.url);
const legacyPlotterModel = require('../../../frontend-legacy/scripts/plotterModel.js') as {
  getTimelineStartMinutes: (blocks: unknown[], events?: unknown[]) => number;
  resolveBlockStyle: (block: unknown, defaults: unknown) => Record<string, unknown>;
};
const legacyQuickAdd = require('../../../frontend-legacy/scripts/quickAddParser.js') as {
  parseWithRuntime: (input: string, runtime: null, options: { now: Date }) => Record<string, unknown>;
};

const FIXED_NOW = new Date(2026, 11, 1, 9, 0);

describe('legacy vs TS dual-run parity (removed in Phase 8)', () => {
  it('plotterModel matches legacy output on shared fixtures', () => {
    const blocks = [{ weekdays: ['Monday'], start_time: '06:45', end_time: '08:00', title: 'CS321' }];
    expect(getTimelineStartMinutes(blocks)).toBe(legacyPlotterModel.getTimelineStartMinutes(blocks));

    const block = { title: 'Math', notes: '', overrides: { title: 'Algebra', color: '#123456' } };
    const defaults = { color: '#ffffff', fontColor: '#222222' };
    expect(resolveBlockStyle(block, defaults)).toEqual(
      legacyPlotterModel.resolveBlockStyle(block, defaults),
    );
  });

  it('quickAddParser deterministic mode matches legacy output across examples', () => {
    for (const ex of QUICK_ADD_EXAMPLES) {
      const tsRes = parseQuickAddSync(ex.text, { now: FIXED_NOW });
      const legacyRes = legacyQuickAdd.parseWithRuntime(ex.text, null, { now: FIXED_NOW });
      expect(tsRes.intent, ex.text).toBe(legacyRes.intent);
      expect(tsRes.action, ex.text).toBe(legacyRes.action);
      expect(tsRes.context, ex.text).toBe(legacyRes.context);
      expect(tsRes.blocks, ex.text).toEqual(legacyRes.blocks);
    }
  });
});
