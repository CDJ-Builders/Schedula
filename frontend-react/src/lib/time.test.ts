import { describe, expect, it } from 'vitest';
import {
  clampTimeWire,
  formatTimeDisplay,
  formatTimeWire,
  from12Hour,
  parseTimeWire,
  snapMinutes,
  to12Hour,
} from './time';

describe('time utilities', () => {
  it('parses 24h and 12h strings accurately including midnight and noon', () => {
    expect(parseTimeWire('00:00')).toEqual({ hours24: 0, minutes: 0 });
    expect(parseTimeWire('12:00')).toEqual({ hours24: 12, minutes: 0 });
    expect(parseTimeWire('12:00 AM')).toEqual({ hours24: 0, minutes: 0 });
    expect(parseTimeWire('12:00 PM')).toEqual({ hours24: 12, minutes: 0 });
    expect(parseTimeWire('1:30 pm')).toEqual({ hours24: 13, minutes: 30 });
    expect(parseTimeWire('23:59:00')).toEqual({ hours24: 23, minutes: 59 });
  });

  it('rejects invalid inputs', () => {
    expect(parseTimeWire(null)).toBeNull();
    expect(parseTimeWire('')).toBeNull();
    expect(parseTimeWire('24:00')).toBeNull();
    expect(parseTimeWire('13:00 PM')).toBeNull();
    expect(parseTimeWire('10:60')).toBeNull();
    expect(parseTimeWire('not-a-time')).toBeNull();
  });

  it('converts cleanly between 24h and 12h', () => {
    expect(to12Hour({ hours24: 0, minutes: 5 })).toEqual({ hour12: 12, minute: 5, period: 'AM' });
    expect(to12Hour({ hours24: 12, minutes: 0 })).toEqual({ hour12: 12, minute: 0, period: 'PM' });
    expect(to12Hour({ hours24: 15, minutes: 45 })).toEqual({
      hour12: 3,
      minute: 45,
      period: 'PM',
    });
    expect(from12Hour({ hour12: 12, minute: 0, period: 'AM' })).toEqual({
      hours24: 0,
      minutes: 0,
    });
    expect(from12Hour({ hour12: 12, minute: 30, period: 'PM' })).toEqual({
      hours24: 12,
      minutes: 30,
    });
  });

  it('formats wire and display values locale-independently', () => {
    expect(formatTimeWire({ hours24: 7, minutes: 5 })).toBe('07:05');
    expect(formatTimeDisplay('00:00', '12h')).toBe('12:00 AM');
    expect(formatTimeDisplay('12:00', '12h')).toBe('12:00 PM');
    expect(formatTimeDisplay('14:30', '24h')).toBe('14:30');
    expect(formatTimeDisplay('invalid')).toBe('');
  });

  it('snaps and clamps within min/max bounds', () => {
    expect(snapMinutes(518, 15)).toBe(525);
    expect(clampTimeWire('08:07', '07:00', '21:00', 15)).toBe('08:00');
    expect(clampTimeWire('06:30', '07:00', '21:00', 15)).toBe('07:00');
    expect(clampTimeWire('22:00', '07:00', '21:00', 15)).toBe('21:00');
    expect(clampTimeWire('bad', '07:00', '21:00', 15)).toBeNull();
  });
});
