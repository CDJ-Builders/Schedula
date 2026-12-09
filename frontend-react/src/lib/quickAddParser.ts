import { getQuickAddSuggestions } from './quickAddExamples';

export interface QuickAddWhen {
  date: string | null;
  relativeDay: 'today' | 'tomorrow' | null;
  week: string | null;
  weekdays: string[];
  timeOfDay: string | null;
  preferredStartTime: string | null;
}

export interface QuickAddBlock {
  title: string;
  description: string;
  weekdays: string[];
  start_time: string;
  end_time: string;
  modality: 'online' | 'onsite';
}

export interface ParseResult {
  intent: 'block' | 'meeting' | 'delete' | 'error';
  action: string | null;
  context: string | null;
  when: QuickAddWhen;
  blocks?: QuickAddBlock[];
  title?: string;
  durationMinutes?: number | null;
  constraints?: string[];
  needsDuration?: boolean;
  weekday?: string | null;
  weekdays?: string[];
  subject?: string;
  subjectLabel?: string;
  message?: string;
}

export interface ParseOptions {
  now?: Date;
}

interface TokenRecord {
  normal: string;
  lemma: string;
  stem: string;
  stopWord: boolean;
  pos: string;
}

interface WinkNlpInstance {
  readDoc: (text: string) => {
    tokens: () => {
      out: (fn: unknown) => string[];
    };
  };
  its?: {
    value?: unknown;
    normal?: unknown;
    lemma?: unknown;
    stem?: unknown;
    stopWordFlag?: unknown;
    pos?: unknown;
  };
}

interface NlpRuntime {
  nlp: WinkNlpInstance;
}

const DAY_NAMES: Record<string, string> = {
  mon: 'Monday',
  monday: 'Monday',
  tue: 'Tuesday',
  tues: 'Tuesday',
  tuesday: 'Tuesday',
  wed: 'Wednesday',
  wednesday: 'Wednesday',
  thu: 'Thursday',
  thur: 'Thursday',
  thurs: 'Thursday',
  thursday: 'Thursday',
  fri: 'Friday',
  friday: 'Friday',
  sat: 'Saturday',
  saturday: 'Saturday',
  sun: 'Sunday',
  sunday: 'Sunday',
  lunes: 'Monday',
  martes: 'Tuesday',
  miercoles: 'Wednesday',
  miércoles: 'Wednesday',
  miyerkules: 'Wednesday',
  jueves: 'Thursday',
  huwebes: 'Thursday',
  viernes: 'Friday',
  biyernes: 'Friday',
  sabado: 'Saturday',
  sábado: 'Saturday',
  domingo: 'Sunday',
  linggo: 'Sunday',
};

const DAY_PATTERN =
  '\\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tues|tue|wed|thurs|thur|thu|fri|sat|sun|lunes|martes|miercoles|miércoles|miyerkules|huwebes|jueves|viernes|biyernes|sabado|sábado|domingo|linggo)\\b';

const TAGLISH_STOP_WORDS = new Set([
  'ako', 'ang', 'at', 'ba', 'din', 'dito', 'doon', 'ito', 'iyan', 'iyon',
  'ka', 'kami', 'kanila', 'kayo', 'ko', 'kundi', 'kung', 'lang', 'mga',
  'mo', 'na', 'namin', 'natin', 'ni', 'nila', 'o', 'pa', 'po', 'rin',
  'sa', 'sila', 'si', 'tayo', 'ng', 'yung', 'yun',
]);

const TAGLISH_SCHEDULE_RULES: Array<[RegExp, string | ((val: string) => string)]> = [
  [/\b(?:bukas|tomorrow)\b/gi, ' tomorrow '],
  [/\b(?:ng\s+)?hapon\b/gi, ' afternoon '],
  [/\b(?:ng\s+)?umaga\b/gi, ' morning '],
  [/\b(?:ng\s+)?gabi\b/gi, ' evening '],
  [/\b(?:mtg|reunion)\b/gi, ' meeting '],
  [/\b(?:oras|hour|hours|hrs|hr)\b/gi, ' hour '],
  [
    /\b(?:miyerkules|huwebes|biyernes|linggo|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo)\b/gi,
    (value) => ` ${DAY_NAMES[value.toLowerCase()] ?? value} `,
  ],
];

const FRAME_PATTERNS = [
  /\b(?:can|could|would)\s+you\b/gi,
  /\bi\s+(?:need|want)\s+to\b/gi,
  /\bhelp\s+me\b/gi,
  /\bfor\s+me\b/gi,
  /\b(?:please|pls|kindly|paki)\b/gi,
];

const FUNCTION_WORDS = new Set([
  'a', 'an', 'the', 'on', 'at', 'for', 'to', 'my', 'me', 'ng', 'sa',
  'ang', 'yung', 'yun', 'ka', 'tayo', 'ako', 'ikaw', 'kami', 'kayo',
  'ko', 'mo', 'namin', 'natin', 'sila', 'si', 'ni', 'mga',
]);

const CONTEXT_RULES = [
  { context: 'meeting', pattern: /\b(?:meeting|meet|mtg|sync|huddle|stand[\s-]?up|catch[\s-]?up|call|reunion|usap)\b|1:1/i },
  { context: 'project', pattern: /\b(?:project|capstone|thesis|deliverable|milestone|defense|group\s+work)\b/i },
  { context: 'event', pattern: /\b(?:event|seminar|webinar|workshop|orientation|activity|practice)\b/i },
  { context: 'class', pattern: /\b(?:class|lecture|lab|recitation|course)\b/i },
  { context: 'study', pattern: /\b(?:study|review|exam|quiz)\b/i },
] as const;

const ACTION_RULES = [
  { action: 'cancel', pattern: /\b(?:cancel|delete|remove|drop|clear|scrap|kanselahin|alisin|burahin|i-cancel)\b/i },
  { action: 'unsupported', pattern: /\b(?:move|reschedule|edit|rename)\b/i },
  { action: 'find_time', pattern: /\b(?:find(?:\s+(?:a\s+)?(?:time|slot))?(?:\s+(?:for|to))?|suggest(?:\s+(?:a\s+)?(?:time|slot))?(?:\s+for)?|look\s+for(?:\s+(?:a\s+)?(?:time|slot))?(?:\s+for)?|when\s+can\s+we|what\s+time\s+works(?:\s+for)?|hanap(?:\s+ng)?)\b/i },
  { action: 'add', pattern: /\b(?:block\s+off|block|add|create|make|set\s+up|book|put|plan|reserve|magdagdag|idagdag|gawa|lagay)\b/i },
] as const;

const CLOCK_TOKEN = '(?:12\\s*nn|noon|midnight|\\d{1,2}(?::\\d{2})?\\s*(?:am|pm|nn)?)';
const DURATION_PATTERN = /\b(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m|oras)\b/i;

let nlpPromise: Promise<NlpRuntime | null> | null = null;

export async function loadNLP(): Promise<NlpRuntime | null> {
  if (!nlpPromise) {
    nlpPromise = Promise.all([
      import('wink-nlp'),
      import('wink-eng-lite-web-model'),
    ])
      .then(([winkModule, modelModule]) => {
        const winkNLP = (winkModule as unknown as { default: (m: unknown, pipes?: string[]) => WinkNlpInstance }).default;
        const model = (modelModule as unknown as { default: unknown }).default;
        if (typeof winkNLP !== 'function' || !model) return null;
        return { nlp: winkNLP(model, ['pos']) };
      })
      .catch(() => null);
  }
  return nlpPromise;
}

function normalizeInput(value: string): string {
  return value
    .normalize('NFKC')
    .replace(/[’‘]/g, "'")
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeScheduleText(text: string): string {
  let normalized = text.toLocaleLowerCase('en');
  for (const [pattern, replacement] of TAGLISH_SCHEDULE_RULES) {
    if (typeof replacement === 'string') {
      normalized = normalized.replace(pattern, replacement);
    } else {
      normalized = normalized.replace(pattern, replacement);
    }
  }
  return normalized.replace(/\btth\b/gi, ' tuesday thursday ').replace(/\s+/g, ' ').trim();
}

function fallbackTokens(text: string): TokenRecord[] {
  return (text.match(/[a-zÀ-ÿ0-9]+(?:['-][a-zÀ-ÿ0-9]+)*/gi) ?? []).map((value) => {
    const normal = value.toLocaleLowerCase('en');
    return {
      normal,
      lemma: normal,
      stem: normal,
      stopWord: TAGLISH_STOP_WORDS.has(normal) || /^(?:a|an|for|in|is|my|the|to|with)$/i.test(normal),
      pos: '',
    };
  });
}

function buildAnalysis(text: string, runtime: NlpRuntime | null) {
  const normalizedInput = normalizeInput(text).toLocaleLowerCase('en');
  const scheduleText = normalizeScheduleText(normalizedInput);
  let records: TokenRecord[] = [];
  if (runtime?.nlp && typeof runtime.nlp.readDoc === 'function') {
    const doc = runtime.nlp.readDoc(scheduleText);
    const its = runtime.nlp.its ?? {};
    const tokens = doc.tokens();
    const values = tokens.out(its.value);
    const normals = tokens.out(its.normal);
    const lemmas = tokens.out(its.lemma);
    const stems = tokens.out(its.stem);
    const stopWords = tokens.out(its.stopWordFlag);
    let partsOfSpeech: string[] = [];
    if (its.pos) {
      try {
        partsOfSpeech = tokens.out(its.pos);
      } catch {
        partsOfSpeech = [];
      }
    }
    records = values.map((value, index) => {
      const normal = (normals[index] ?? value).toLocaleLowerCase('en');
      const lemma = (lemmas[index] ?? normal).toLocaleLowerCase('en');
      const stem = (stems[index] ?? normal).toLocaleLowerCase('en');
      return {
        normal,
        lemma,
        stem,
        stopWord: normal !== 'may' && (Boolean(stopWords[index]) || TAGLISH_STOP_WORDS.has(normal)),
        pos: partsOfSpeech[index] ?? '',
      };
    });
  } else {
    records = fallbackTokens(scheduleText);
  }
  return { records };
}

function consumeMatch(text: string, expression: RegExp) {
  const match = expression.exec(text);
  if (!match) return { match: null, remaining: text };
  return {
    match,
    remaining: `${text.slice(0, match.index)} ${text.slice(match.index + match[0].length)}`,
  };
}

function consumeExact(text: string, value: string): string {
  if (!value) return text;
  const index = text.toLocaleLowerCase('en').indexOf(value.toLocaleLowerCase('en'));
  if (index < 0) return text;
  return `${text.slice(0, index)} ${text.slice(index + value.length)}`;
}

function cleanFramePhrases(text: string): string {
  let cleaned = text;
  for (const pattern of FRAME_PATTERNS) {
    cleaned = cleaned.replace(pattern, ' ');
  }
  return cleaned.replace(/\s+/g, ' ').trim();
}

function detectContext(text: string): string | null {
  let best: { context: string; index: number } | null = null;
  for (const rule of CONTEXT_RULES) {
    const match = rule.pattern.exec(text);
    if (match && (!best || match.index < best.index)) {
      best = { context: rule.context, index: match.index };
    }
  }
  return best ? best.context : null;
}

function detectAction(text: string, analysis: { records: TokenRecord[] }) {
  for (const rule of ACTION_RULES) {
    const match = rule.pattern.exec(text);
    if (match) return { action: rule.action, matched: match[0], index: match.index, unknown: false };
  }

  const scheduleMatch = /\bschedule\b/i.exec(text);
  if (scheduleMatch) {
    const before = text.slice(0, scheduleMatch.index);
    const after = text.slice(scheduleMatch.index + scheduleMatch[0].length).trimStart();
    const startsWithRequestObject = /^(?:me|a|an|the|my)\b/i.test(after);
    const startsWithContext = CONTEXT_RULES.some((rule) => {
      const m = rule.pattern.exec(after);
      return m && m.index < 4;
    });
    const scheduleNoun = /\b(?:class|weekly|my)\s*$/i.test(before);
    if (!scheduleNoun && (scheduleMatch.index === 0 || startsWithRequestObject || startsWithContext)) {
      return { action: 'add', matched: scheduleMatch[0], index: scheduleMatch.index, unknown: false };
    }
  }

  const leading = /^\s*([a-zÀ-ÿ][a-zÀ-ÿ'-]*)\b/i.exec(text);
  if (leading?.[1]) {
    const leadWord = leading[1];
    const token = analysis.records.find((r) => r.normal === leadWord.toLocaleLowerCase('en'));
    const rest = text.slice(leading.index + leading[0].length).trim();
    const commandObject =
      /^(?:my|our|your|a|an|the|this|that)\b/i.test(rest) ||
      CONTEXT_RULES.some((rule) => {
        const m = rule.pattern.exec(rest);
        return m && m.index === 0;
      });
    const leadingIsContext = CONTEXT_RULES.some((rule) => {
      const m = rule.pattern.exec(text);
      return m && m.index === leading.index + leading[0].indexOf(leadWord);
    });
    if (token && /^(?:VB|VERB)/i.test(token.pos) && commandObject && !leadingIsContext) {
      return {
        action: 'unsupported',
        matched: leadWord,
        index: leading.index + leading[0].indexOf(leadWord),
        unknown: true,
      };
    }
  }
  return null;
}

interface ClockToken {
  minutes: number;
  period: 'am' | 'pm' | '24h' | '';
  midnight: boolean;
}

function parseClockToken(token: string): ClockToken | null {
  const value = token.trim().toLocaleLowerCase('en').replace(/\s+/g, '');
  if (value === 'noon' || value === '12nn' || value === '12n') {
    return { minutes: 12 * 60, period: 'pm', midnight: false };
  }
  if (value === 'midnight') {
    return { minutes: 0, period: 'am', midnight: true };
  }
  const match = /^(\d{1,2})(?::(\d{2}))?(am|pm|nn)?$/.exec(value);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2] ?? 0);
  const suffix = match[3] ?? '';
  if (minute > 59) return null;
  if (suffix === 'nn') {
    if (hour !== 12) return null;
    return { minutes: 12 * 60 + minute, period: 'pm', midnight: false };
  }
  if (suffix === 'am' || suffix === 'pm') {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (suffix === 'pm' ? 12 : 0);
    return { minutes: hour * 60 + minute, period: suffix, midnight: false };
  }
  if (hour > 23) return null;
  return { minutes: hour * 60 + minute, period: hour > 12 ? '24h' : '', midnight: false };
}

function timeOfDayHint(text: string): string | null {
  const match = /\b(morning|afternoon|evening|umaga|hapon|gabi)\b/i.exec(text);
  if (!match?.[1]) return null;
  const raw = match[1].toLocaleLowerCase('en');
  if (raw === 'umaga') return 'morning';
  if (raw === 'hapon') return 'afternoon';
  if (raw === 'gabi') return 'evening';
  return raw;
}

function applyClockHint(clock: ClockToken, hint: string | null, inferredPeriod = ''): ClockToken {
  if (clock.period === '24h' || clock.period === 'am' || clock.period === 'pm') return clock;
  const period =
    inferredPeriod || (hint === 'morning' ? 'am' : hint === 'afternoon' || hint === 'evening' ? 'pm' : '');
  if (!period) return clock;
  const hour = Math.floor(clock.minutes / 60);
  const minute = clock.minutes % 60;
  if (hour > 12) return clock;
  const adjusted = (hour % 12) + (period === 'pm' ? 12 : 0);
  return { minutes: adjusted * 60 + minute, period: period as 'am' | 'pm', midnight: false };
}

function formatTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function parseTimeRange(text: string, hint: string | null = null) {
  const rangePattern = new RegExp(
    `\\b(?:from\\s+)?(${CLOCK_TOKEN})\\s*(?:-|to|until|till|through|hanggang)\\s*(${CLOCK_TOKEN})\\b`,
    'i',
  );
  const range = rangePattern.exec(text);
  if (range?.[1] && range[2]) {
    let startClock = parseClockToken(range[1]);
    let endClock = parseClockToken(range[2]);
    if (!startClock || !endClock) return null;
    const startHasPeriod = /(?:am|pm|nn)$/i.test(range[1]) || /^(?:noon|midnight)$/i.test(range[1]);
    const endHasPeriod = /(?:am|pm|nn)$/i.test(range[2]) || /^(?:noon|midnight)$/i.test(range[2]);
    let startPeriod = startClock.period;
    let endPeriod = endClock.period;
    if (startPeriod !== '24h' && endPeriod !== '24h') {
      const inferred =
        startPeriod === 'am' || startPeriod === 'pm'
          ? startPeriod
          : endPeriod === 'am' || endPeriod === 'pm'
            ? endPeriod
            : '';
      startClock = applyClockHint(startClock, hint, inferred);
      endClock = applyClockHint(endClock, hint, inferred);
      startPeriod = startClock.period;
      endPeriod = endClock.period;
      if (startHasPeriod && !endHasPeriod && startPeriod === 'am') {
        const unmarkedEnd = parseClockToken(range[2]);
        if (unmarkedEnd && unmarkedEnd.minutes <= startClock.minutes && unmarkedEnd.minutes < 12 * 60) {
          endClock = applyClockHint(unmarkedEnd, hint, 'pm');
          endPeriod = endClock.period;
        }
      }
      if (startPeriod === 'pm' && !/pm|am|nn/i.test(range[1]) && Math.floor(startClock.minutes / 60) === 12) {
        startClock = { minutes: 12 * 60 + (startClock.minutes % 60), period: 'pm', midnight: false };
      }
    }
    const start = startClock.minutes;
    let end = endClock.minutes;
    if (/^midnight$/i.test(range[2]) && start > 0) end = 24 * 60;
    if (startPeriod !== '24h' && end <= start && endPeriod !== 'am' && endPeriod !== 'pm') end += 12 * 60;
    if (end <= start && startPeriod !== '24h' && endPeriod === 'pm' && start < 12 * 60) end += 12 * 60;
    if (start < 0 || start >= 24 * 60 || end <= start || end > 24 * 60) return null;
    return {
      start_time: formatTime(start),
      end_time: formatTime(end),
      start_minutes: start,
      end_minutes: end,
      matched: range[0],
    };
  }

  const startWithDurationPattern = new RegExp(
    `\\b(?:at\\s+)?(${CLOCK_TOKEN})\\s+for\\s+(\\d+(?:\\.\\d+)?)\\s*(hours?|hrs?|h|minutes?|mins?|m|oras)\\b`,
    'i',
  );
  const startWithDuration = startWithDurationPattern.exec(text);
  if (!startWithDuration?.[1] || !startWithDuration[2] || !startWithDuration[3]) return null;
  const startClock = parseClockToken(startWithDuration[1]);
  if (!startClock) return null;
  const start = applyClockHint(startClock, hint).minutes;
  const amount = Number(startWithDuration[2]);
  const unit = startWithDuration[3].toLocaleLowerCase('en');
  const duration = /^(?:h|hr|hrs|hour|hours|oras)$/i.test(unit) ? amount * 60 : amount;
  if (!Number.isInteger(duration) || duration <= 0 || duration > 900) return null;
  const end = start + duration;
  if (start < 0 || start >= 24 * 60 || end <= start || end > 24 * 60) return null;
  return {
    start_time: formatTime(start),
    end_time: formatTime(end),
    start_minutes: start,
    end_minutes: end,
    matched: startWithDuration[0],
  };
}

function parseDurationInfo(text: string) {
  const match = DURATION_PATTERN.exec(text);
  if (!match?.[1] || !match[2]) return null;
  const amount = Number(match[1]);
  const unit = match[2].toLocaleLowerCase('en');
  const minutes = /^(?:h|hr|hrs|hour|hours|oras)$/i.test(unit) ? amount * 60 : amount;
  return Number.isInteger(minutes) && minutes >= 60 && minutes <= 900 && minutes % 60 === 0
    ? { minutes, matched: match[0] }
    : { minutes: null, matched: match[0] };
}

export function parseDays(text: string): string[] {
  const found: string[] = [];
  const expression = new RegExp(DAY_PATTERN, 'gi');
  let match: RegExpExecArray | null;
  while ((match = expression.exec(text))) {
    const day = DAY_NAMES[match[0].toLocaleLowerCase('en')];
    if (day && !found.includes(day)) found.push(day);
  }
  if (/\btth\b/i.test(text)) {
    for (const d of ['Tuesday', 'Thursday']) {
      if (!found.includes(d)) found.push(d);
    }
  }
  if (/\bweekdays?\b/i.test(text)) {
    for (const d of ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']) {
      if (!found.includes(d)) found.push(d);
    }
  }
  if (/\bweekends?\b/i.test(text)) {
    for (const d of ['Saturday', 'Sunday']) {
      if (!found.includes(d)) found.push(d);
    }
  }
  return found;
}

function formatDate(date: Date | null): string | null {
  if (!date) return null;
  return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function extractWhen(text: string, now: Date, timeRange: ReturnType<typeof parseTimeRange>) {
  const relativeMatch = /\b(today|tomorrow|bukas)\b/i.exec(text);
  const relativeDay: 'today' | 'tomorrow' | null = relativeMatch?.[1]
    ? /^(?:tomorrow|bukas)$/i.test(relativeMatch[1])
      ? 'tomorrow'
      : 'today'
    : null;
  const relativeDate = relativeDay ? new Date(now.getTime()) : null;
  if (relativeDate && relativeDay === 'tomorrow') {
    relativeDate.setDate(relativeDate.getDate() + 1);
  }
  const weekdays = parseDays(text);
  if (relativeDate) {
    const wd = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
      relativeDate.getDay()
    ];
    if (wd && !weekdays.includes(wd)) weekdays.push(wd);
  }
  const weekMatch = /\b(?:this|next)\s+week\b/i.exec(text);
  const weekendMatch = /\b(?:this|next)\s+weekend\b/i.exec(text);
  const week = weekendMatch
    ? weekendMatch[0].toLocaleLowerCase('en')
    : weekMatch
      ? weekMatch[0].toLocaleLowerCase('en')
      : null;

  const when: QuickAddWhen = {
    date: formatDate(relativeDate),
    relativeDay,
    week,
    weekdays,
    timeOfDay: timeOfDayHint(text),
    preferredStartTime: null,
  };

  let remaining = text
    .replace(/\b(?:today|tomorrow|bukas)\b/gi, ' ')
    .replace(/\b(?:this|next)\s+(?:week|weekend)\b/gi, ' ')
    .replace(/\b(?:weekdays?|weekends?)\b/gi, ' ')
    .replace(/\btth\b/gi, ' ')
    .replace(new RegExp(DAY_PATTERN, 'gi'), ' ');

  const daypartPattern = /\b(?:(?:in\s+the|ng)\s+)?(morning|afternoon|evening|umaga|hapon|gabi)\b/gi;
  const matches: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = daypartPattern.exec(text))) {
    const before = text.slice(0, match.index);
    const explicitPhrase =
      /^(?:in\s+the|ng)\s+/i.test(match[0]) || /\b(?:in\s+the|ng)\s*$/i.test(before);
    const dayBefore = new RegExp(`(?:${DAY_PATTERN})\\s*$`, 'i').test(before);
    const timeIndex = timeRange
      ? text.toLocaleLowerCase('en').indexOf(timeRange.matched.toLocaleLowerCase('en'))
      : -1;
    if (explicitPhrase || when.relativeDay || dayBefore || (timeIndex >= 0 && match.index > timeIndex)) {
      matches.push(match[0]);
    }
  }
  for (const val of matches) {
    remaining = consumeExact(remaining, val);
  }
  return { value: when, remaining: remaining.replace(/\s+/g, ' ').trim() };
}

function trimFunctionWords(text: string): string {
  let cleaned = text.replace(/[;,]+/g, ' ').replace(/[\\/]+/g, ' ').replace(/\s+/g, ' ').trim();
  let previous = '';
  while (cleaned !== previous) {
    previous = cleaned;
    const words = cleaned.split(' ').filter(Boolean);
    if (words[0] && FUNCTION_WORDS.has(words[0].toLocaleLowerCase('en'))) words.shift();
    const last = words[words.length - 1];
    if (last && FUNCTION_WORDS.has(last.toLocaleLowerCase('en'))) words.pop();
    cleaned = words.join(' ').replace(/^[\s,;:.!?-]+|[\s,;:.!?-]+$/g, '').trim();
  }
  return cleaned;
}

function capitalizeTitle(text: string): string {
  const cleaned = trimFunctionWords(text);
  return cleaned ? cleaned.charAt(0).toLocaleUpperCase('en') + cleaned.slice(1) : '';
}

function parseWithAnalysis(
  input: string,
  analysis: { records: TokenRecord[] },
  options?: ParseOptions,
): ParseResult {
  const text = normalizeInput(input);
  const now = options?.now instanceof Date ? options.now : new Date();
  const emptyWhen: QuickAddWhen = {
    date: null,
    relativeDay: null,
    week: null,
    weekdays: [],
    timeOfDay: null,
    preferredStartTime: null,
  };
  if (!text) return { intent: 'error', action: null, context: null, when: emptyWhen, message: 'Type a schedule request first.' };
  if (text.length > 240) {
    return { intent: 'error', action: null, context: null, when: emptyWhen, message: 'Keep Quick Add under 240 characters.' };
  }

  let framedText = cleanFramePhrases(text);
  if (
    /^\s*may\s+(?:a\s+)?(?:meeting|meet|mtg|sync|huddle|call)\b/i.test(framedText) &&
    /\b(?:tayo|bukas|ng\s+(?:hapon|umaga|gabi)|hapon|umaga|gabi)\b/i.test(framedText)
  ) {
    framedText = framedText.replace(/^\s*may\s+/i, '');
  }
  const context = detectContext(framedText);
  const actionInfo = detectAction(framedText, analysis);
  const action = actionInfo ? actionInfo.action : null;
  const timeHint = timeOfDayHint(framedText);
  const timeRange = parseTimeRange(framedText, timeHint);
  const duration = parseDurationInfo(framedText);

  let remaining = framedText;
  if (timeRange) remaining = consumeExact(remaining, timeRange.matched);
  remaining = consumeMatch(remaining, DURATION_PATTERN).remaining;
  const whenSlot = extractWhen(remaining, now, timeRange);
  remaining = whenSlot.remaining;
  const modalityRes = consumeMatch(
    remaining,
    /\b(?:online|onsite|on-site|in\s+person|in-person|zoom|google\s+meet|teams)\b/i,
  );
  const modality: 'online' | 'onsite' =
    modalityRes.match && /\b(?:online|zoom|google\s+meet|teams)\b/i.test(modalityRes.match[0])
      ? 'online'
      : 'onsite';
  remaining = modalityRes.remaining;

  const roomRes = consumeMatch(remaining, /\b(?:room|rm\.?)\s*#?[\w-]+\b/i);
  const room = roomRes.match ? roomRes.match[0].replace(/\s+/g, ' ').trim() : null;
  remaining = roomRes.remaining;

  const instructorRes = consumeMatch(
    remaining,
    /\b(?:sir|prof(?:essor)?|mr|mrs|ms)\.?\s+[a-z][\w'-]*(?:\s+[a-z][\w'-]*)?/i,
  );
  const instructor = instructorRes.match ? instructorRes.match[0].replace(/\s+/g, ' ').trim() : null;
  remaining = instructorRes.remaining;

  if (actionInfo?.matched) remaining = consumeExact(remaining, actionInfo.matched);
  remaining = remaining.replace(/\b(?:weekly|recurring|every\s+week)\b/gi, ' ');
  remaining = remaining.replace(/\bmtg\b/gi, 'meeting');
  const title = capitalizeTitle(remaining);
  const when = whenSlot.value;

  if (action === 'unsupported') {
    const message = actionInfo?.unknown
      ? `Quick Add cannot handle “${actionInfo.matched}” requests yet.`
      : 'Moving blocks isn’t supported yet.';
    return { intent: 'error', action, context, when, message };
  }

  if (action === 'cancel') {
    const rawSubject = trimFunctionWords(remaining);
    const genericSubject = /^(?:class|classes|course|courses|lecture|lectures|block|blocks)$/i.test(
      rawSubject,
    );
    return {
      intent: 'delete',
      action,
      context,
      when,
      weekday: when.weekdays.length === 1 ? (when.weekdays[0] ?? null) : null,
      weekdays: when.weekdays,
      subject: genericSubject ? '' : rawSubject,
      subjectLabel: rawSubject,
    };
  }

  const hasMeetingContext = CONTEXT_RULES[0].pattern.test(framedText);
  const requestsSmartSchedule = action === 'find_time' || (hasMeetingContext && action !== 'add');
  if (
    hasMeetingContext &&
    (!timeRange || !when.weekdays.length) &&
    (action === 'add' || action === 'find_time' || action === null || requestsSmartSchedule)
  ) {
    const durationMinutes =
      duration?.minutes ?? (timeRange ? timeRange.end_minutes - timeRange.start_minutes : null);
    const meetingTitle =
      title || (context ? context.charAt(0).toLocaleUpperCase('en') + context.slice(1) : 'Meeting');
    const constraints: string[] = [];
    if (when.relativeDay) constraints.push(when.relativeDay);
    else if (when.weekdays.length) constraints.push('a specific weekday');
    if (when.timeOfDay) constraints.push('a time of day');
    if (when.week) constraints.push('a specific week');
    if (timeRange) {
      when.preferredStartTime = timeRange.start_time;
      constraints.push('a preferred start time');
    }
    return {
      intent: 'meeting',
      action,
      context: context ?? 'meeting',
      when,
      title: meetingTitle,
      durationMinutes,
      constraints: Array.from(new Set(constraints)),
      needsDuration: durationMinutes === null,
    };
  }

  if (timeRange && when.weekdays.length && action !== 'find_time') {
    const details = [room, instructor].filter(Boolean);
    const blockTitle =
      title || (context ? context.charAt(0).toLocaleUpperCase('en') + context.slice(1) : '');
    if (!blockTitle) {
      return { intent: 'error', action, context, when, message: 'Add a class or event name to the request.' };
    }
    return {
      intent: 'block',
      action,
      context,
      when,
      blocks: when.weekdays.map((wd) => ({
        title: blockTitle,
        description: details.join(' · '),
        weekdays: [wd],
        start_time: timeRange.start_time,
        end_time: timeRange.end_time,
        modality,
      })),
    };
  }

  const [s0, s1] = getQuickAddSuggestions(2);
  let msg = 'Describe a weekly block with a weekday and time range, or ask for a meeting suggestion.';
  if (timeRange && !when.weekdays.length) msg = 'Add a weekday to create a weekly block.';
  else if (!timeRange && when.weekdays.length) msg = 'Add a time range to create a weekly block.';
  if (s0 && s1) {
    msg += ` Try “${s0}” or “${s1}”.`;
  }
  return { intent: 'error', action, context, when, message: msg };
}

export function parseQuickAddSync(input: string, options?: ParseOptions): ParseResult {
  const text = normalizeInput(input);
  return parseWithAnalysis(text, buildAnalysis(text, null), options);
}

export async function parseQuickAdd(input: string, options?: ParseOptions): Promise<ParseResult> {
  const text = normalizeInput(input);
  if (!text || text.length > 240) {
    return parseWithAnalysis(text, buildAnalysis(text, null), options);
  }
  const runtime = await loadNLP();
  return parseWithAnalysis(text, buildAnalysis(text, runtime), options);
}
