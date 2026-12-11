export interface ParsedTime {
  hours24: number;
  minutes: number;
}

export interface Time12h {
  hour12: number;
  minute: number;
  period: 'AM' | 'PM';
}

const pad2 = (n: number): string => String(n).padStart(2, '0');

export function toMinutes(hours24: number, minutes: number): number {
  return hours24 * 60 + minutes;
}

export function fromMinutes(totalMinutes: number): ParsedTime {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  return {
    hours24: Math.floor(clamped / 60),
    minutes: clamped % 60,
  };
}

export function parseTimeWire(raw: string | null | undefined): ParsedTime | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // 24h format: "HH:mm" or "H:mm" or "HH:mm:ss"
  const match24 = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(trimmed);
  if (match24) {
    const h = Number(match24[1]);
    const m = Number(match24[2]);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      return { hours24: h, minutes: m };
    }
    return null;
  }

  // 12h format: "h:mm AM/PM" or "hh:mm am/pm"
  const match12 = /^(\d{1,2}):(\d{2})\s*(am|pm)$/i.exec(trimmed);
  if (match12) {
    const h12 = Number(match12[1]);
    const m = Number(match12[2]);
    const period = (match12[3] || '').toUpperCase();
    if (h12 >= 1 && h12 <= 12 && m >= 0 && m <= 59) {
      let h24 = h12 % 12;
      if (period === 'PM') h24 += 12;
      return { hours24: h24, minutes: m };
    }
  }

  return null;
}

export function formatTimeWire(time: ParsedTime): string {
  const h = ((time.hours24 % 24) + 24) % 24;
  const m = ((time.minutes % 60) + 60) % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

export function to12Hour(time: ParsedTime): Time12h {
  const h24 = ((time.hours24 % 24) + 24) % 24;
  const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour12, minute: time.minutes, period };
}

export function from12Hour(time12: Time12h): ParsedTime {
  const h12 = ((time12.hour12 - 1 + 12) % 12) + 1;
  const m = ((time12.minute % 60) + 60) % 60;
  let hours24 = h12 % 12;
  if (time12.period === 'PM') hours24 += 12;
  return { hours24, minutes: m };
}

export function formatTimeDisplay(
  raw: string | null | undefined,
  mode: '12h' | '24h' = '12h',
): string {
  const parsed = parseTimeWire(raw);
  if (!parsed) return '';
  if (mode === '24h') return formatTimeWire(parsed);
  const { hour12, minute, period } = to12Hour(parsed);
  return `${String(hour12)}:${pad2(minute)} ${period}`;
}

export function snapMinutes(totalMinutes: number, stepMinutes = 15): number {
  if (stepMinutes <= 1) return Math.round(totalMinutes);
  return Math.round(totalMinutes / stepMinutes) * stepMinutes;
}

export function clampTimeWire(
  wire: string,
  minWire?: string | null,
  maxWire?: string | null,
  stepMinutes = 1,
): string | null {
  const parsed = parseTimeWire(wire);
  if (!parsed) return null;
  let total = snapMinutes(toMinutes(parsed.hours24, parsed.minutes), stepMinutes);
  total = Math.max(0, Math.min(23 * 60 + 59, total));

  const minParsed = parseTimeWire(minWire);
  if (minParsed) {
    total = Math.max(total, toMinutes(minParsed.hours24, minParsed.minutes));
  }
  const maxParsed = parseTimeWire(maxWire);
  if (maxParsed) {
    total = Math.min(total, toMinutes(maxParsed.hours24, maxParsed.minutes));
  }

  return formatTimeWire(fromMinutes(total));
}
