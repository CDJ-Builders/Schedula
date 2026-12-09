export const STYLE_KEYS = [
  'color',
  'fontColor',
  'gradient',
  'fontGradient',
  'fontFamily',
  'title',
  'description',
  'notes',
] as const;

export type StyleKey = (typeof STYLE_KEYS)[number];

export interface BlockStyleOverrides {
  color?: string;
  fontColor?: string;
  gradient?: boolean;
  fontGradient?: boolean;
  fontFamily?: string;
  title?: string;
  description?: string;
  notes?: string;
}

export interface BatchDefaults {
  color?: string;
  fontColor?: string;
  gradient?: boolean;
  fontGradient?: boolean;
  fontFamily?: string;
}

export interface PlotterBlock {
  id?: string;
  title?: string;
  description?: string;
  notes?: string;
  weekdays?: string[];
  start_time?: string;
  end_time?: string;
  modality?: string;
  overrides?: BlockStyleOverrides;
}

export interface PlotterDatedEvent {
  start_at?: string;
  end_at?: string;
}

export interface ResolvedBlockStyle {
  color: string | undefined;
  fontColor: string | undefined;
  gradient: boolean;
  fontGradient: boolean;
  fontFamily: string;
  title: string;
  description: string;
  notes: string;
}

export function parseClockMinutes(value: unknown): number | null {
  if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    return null;
  }
  const [hoursStr, minutesStr] = value.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  return hours * 60 + minutes;
}

export function getTimelineStartMinutes(
  blocks: readonly PlotterBlock[] = [],
  events: readonly PlotterDatedEvent[] = [],
  defaultStart = 7 * 60,
): number {
  let earliest = defaultStart;

  for (const block of blocks) {
    const start = parseClockMinutes(block.start_time);
    const end = parseClockMinutes(block.end_time);
    if (
      Array.isArray(block.weekdays) &&
      block.weekdays.length > 0 &&
      start !== null &&
      end !== null &&
      end > start
    ) {
      earliest = Math.min(earliest, start);
    }
  }

  for (const event of events) {
    if (!event.start_at || !event.end_at) continue;
    const startAt = new Date(event.start_at);
    const endAt = new Date(event.end_at);
    if (!Number.isNaN(startAt.getTime()) && !Number.isNaN(endAt.getTime()) && endAt > startAt) {
      earliest = Math.min(earliest, startAt.getHours() * 60 + startAt.getMinutes());
    }
  }

  return earliest < defaultStart ? Math.floor(earliest / 60) * 60 : defaultStart;
}

export function resolveBlockStyle(
  block: PlotterBlock,
  batchDefaults: BatchDefaults,
): ResolvedBlockStyle {
  const overrides = block.overrides ?? {};
  const style: ResolvedBlockStyle = {
    color: batchDefaults.color,
    fontColor: batchDefaults.fontColor,
    gradient: Boolean(batchDefaults.gradient),
    fontGradient: Boolean(batchDefaults.fontGradient),
    fontFamily: batchDefaults.fontFamily || 'system',
    title: block.title || '',
    description: block.description || '',
    notes: block.notes || '',
  };

  for (const key of STYLE_KEYS) {
    if (Object.prototype.hasOwnProperty.call(overrides, key)) {
      const val = overrides[key];
      if (key === 'gradient' || key === 'fontGradient') {
        style[key] = Boolean(val);
      } else if (key === 'fontFamily' || key === 'title' || key === 'description' || key === 'notes') {
        style[key] = typeof val === 'string' ? val : '';
      } else {
        style[key] = typeof val === 'string' ? val : undefined;
      }
    }
  }

  if (!style.title.trim()) {
    style.title = block.title || 'Untitled block';
  }

  return style;
}

function setOneBlockOverride(
  block: PlotterBlock,
  patch: BlockStyleOverrides,
  batchDefaults?: BatchDefaults,
): PlotterBlock {
  const overrides: BlockStyleOverrides = { ...(block.overrides ?? {}) };
  for (const [rawKey, value] of Object.entries(patch)) {
    const key = rawKey as StyleKey;
    if (!STYLE_KEYS.includes(key)) continue;
    const inherited = batchDefaults
      ? resolveBlockStyle({ ...block, overrides: {} }, batchDefaults)[key]
      : undefined;
    if (
      (key === 'title' && !String(value ?? '').trim()) ||
      (batchDefaults !== undefined && value === inherited)
    ) {
      Reflect.deleteProperty(overrides, key);
    } else {
      (overrides as Record<string, unknown>)[key] = value;
    }
  }
  const next: PlotterBlock = { ...block };
  if (Object.keys(overrides).length > 0) {
    next.overrides = overrides;
  } else {
    delete next.overrides;
  }
  return next;
}

function clearOneBlockOverride(block: PlotterBlock, field?: StyleKey): PlotterBlock {
  const overrides: BlockStyleOverrides = { ...(block.overrides ?? {}) };
  if (field) {
    Reflect.deleteProperty(overrides, field);
  } else {
    for (const key of Object.keys(overrides) as StyleKey[]) {
      Reflect.deleteProperty(overrides, key);
    }
  }
  const next: PlotterBlock = { ...block };
  if (Object.keys(overrides).length > 0) {
    next.overrides = overrides;
  } else {
    delete next.overrides;
  }
  return next;
}

export function applyBatch(
  blocks: readonly PlotterBlock[],
  batchDefaults: BatchDefaults,
  patch: BatchDefaults,
  options: { skipOverridden?: boolean } = {},
): { blocks: PlotterBlock[]; batchDefaults: BatchDefaults } {
  const skipOverridden = options.skipOverridden !== false;
  const nextBlocks = blocks.map((block) => {
    const overrides: BlockStyleOverrides = { ...(block.overrides ?? {}) };
    for (const rawKey of Object.keys(patch)) {
      const key = rawKey as StyleKey;
      if (!STYLE_KEYS.includes(key)) continue;
      if (!skipOverridden) {
        Reflect.deleteProperty(overrides, key);
      }
    }
    const next: PlotterBlock = { ...block };
    if (Object.keys(overrides).length > 0) {
      next.overrides = overrides;
    } else {
      delete next.overrides;
    }
    return next;
  });

  return {
    blocks: nextBlocks,
    batchDefaults: { ...batchDefaults, ...patch },
  };
}

export function setBlockOverride(
  blocks: readonly PlotterBlock[],
  id: string,
  patch: BlockStyleOverrides,
  batchDefaults?: BatchDefaults,
): PlotterBlock[] {
  return blocks.map((block) =>
    block.id === id ? setOneBlockOverride(block, patch, batchDefaults) : block,
  );
}

export function clearBlockOverride(
  blocks: readonly PlotterBlock[],
  id: string,
  field?: StyleKey,
): PlotterBlock[] {
  return blocks.map((block) =>
    block.id === id ? clearOneBlockOverride(block, field) : block,
  );
}

export function setBlockSelected(
  selectedIds: ReadonlySet<string>,
  id: string,
  selected: boolean,
): Set<string> {
  const next = new Set(selectedIds);
  if (selected) next.add(id);
  else next.delete(id);
  return next;
}

export function blocksOverlap(a: PlotterBlock, b: PlotterBlock): boolean {
  const aStart = parseClockMinutes(a.start_time);
  const aEnd = parseClockMinutes(a.end_time);
  const bStart = parseClockMinutes(b.start_time);
  const bEnd = parseClockMinutes(b.end_time);
  if (aStart === null || aEnd === null || bStart === null || bEnd === null) return false;
  if (aEnd <= aStart || bEnd <= bStart) return false;

  const aDays = new Set(a.weekdays ?? []);
  const sharesDay = (b.weekdays ?? []).some((d) => aDays.has(d));
  if (!sharesDay) return false;

  return aStart < bEnd && bStart < aEnd;
}
