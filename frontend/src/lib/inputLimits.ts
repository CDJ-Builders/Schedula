export const INPUT_LIMITS = {
  reviewContent: 600,
  scheduleName: 80,
  courseTitle: 100,
  room: 60,
  instructor: 80,
  teamName: 80,
  displayName: 80,
  email: 254,
  passwordMin: 6,
  passwordMax: 128,
} as const;

export interface InputLimitResult {
  value: string;
  error: string | null;
}

export function enforceTextLimit(raw: string, maxLength: number): InputLimitResult {
  if (maxLength > 0 && raw.length > maxLength) {
    return {
      value: raw.slice(0, maxLength),
      error: `Maximum allowed: ${String(maxLength)} characters. Shorten this field to continue.`,
    };
  }
  return { value: raw, error: null };
}

export function enforceNumberBounds(
  raw: string,
  min?: number,
  max?: number,
): InputLimitResult {
  if (raw === '') return { value: '', error: null };
  const num = Number(raw);
  if (!Number.isFinite(num)) return { value: raw, error: null };
  if (max !== undefined && num > max) {
    return {
      value: String(max),
      error: `Maximum allowed: ${String(max)}. Value was reduced to this limit; lower it to continue.`,
    };
  }
  if (min !== undefined && num < min) {
    return {
      value: String(min),
      error: `Minimum allowed: ${String(min)}. Value was raised to this limit; adjust it to continue.`,
    };
  }
  return { value: raw, error: null };
}
