import { describe, expect, it } from 'vitest';
import { enforceNumberBounds, enforceTextLimit } from './inputLimits';

describe('inputLimits', () => {
  it('enforces max text length and returns error message when exceeded', () => {
    expect(enforceTextLimit('hello', 10)).toEqual({ value: 'hello', error: null });
    expect(enforceTextLimit('hello world', 5)).toEqual({
      value: 'hello',
      error: 'Maximum allowed: 5 characters. Shorten this field to continue.',
    });
  });

  it('enforces numeric min/max bounds', () => {
    expect(enforceNumberBounds('', 1, 10)).toEqual({ value: '', error: null });
    expect(enforceNumberBounds('abc', 1, 10)).toEqual({ value: 'abc', error: null });
    expect(enforceNumberBounds('5', 1, 10)).toEqual({ value: '5', error: null });
    expect(enforceNumberBounds('0', 1, 10)).toEqual({
      value: '1',
      error: 'Minimum allowed: 1. Value was raised to this limit; adjust it to continue.',
    });
    expect(enforceNumberBounds('15', 1, 10)).toEqual({
      value: '10',
      error: 'Maximum allowed: 10. Value was reduced to this limit; lower it to continue.',
    });
  });
});
