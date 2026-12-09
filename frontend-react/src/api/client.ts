import { z } from 'zod';

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly fieldErrors?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    opts?: { code?: string; fieldErrors?: Record<string, string> },
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = opts?.code;
    this.fieldErrors = opts?.fieldErrors;
  }
}

export class ApiSchemaError extends Error {
  readonly path: string;

  constructor(path: string, message: string) {
    super(`Response validation failed for ${path}: ${message}`);
    this.name = 'ApiSchemaError';
    this.path = path;
  }
}

const AccessTokenResponseSchema = z
  .object({
    token: z.string().min(1),
  })
  .passthrough();

let accessToken: string | null = null;
let refreshing: Promise<string | null> | null = null;
let onUnauthorizedHandler: (() => void) | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorizedHandler = handler;
}

export function readCsrfToken(): string {
  if (typeof document === 'undefined') return '';
  const match = /(?:^|;\s*)schedula_csrf=([^;]+)/.exec(document.cookie);
  return match?.[1] ? decodeURIComponent(match[1]) : '';
}

export async function refreshAccessToken(): Promise<string | null> {
  refreshing ??= (async () => {
    try {
      const res = await fetch('/api/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'X-CSRF-Token': readCsrfToken(),
        },
      });
      if (!res.ok) return null;
      const raw: unknown = await res.json();
      const parsed = AccessTokenResponseSchema.safeParse(raw);
      if (!parsed.success) return null;
      accessToken = parsed.data.token;
      return accessToken;
    } catch {
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

export interface ApiOptions<T> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  schema: z.ZodType<T>;
  signal?: AbortSignal;
  noRefresh?: boolean;
  credentials?: RequestCredentials;
  includeCsrf?: boolean;
  timeoutMs?: number;
}

async function sendRequest<T>(path: string, opts: ApiOptions<T>): Promise<Response> {
  const headers = new Headers();
  headers.set('Accept', 'application/json');
  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }
  if (opts.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  if (opts.includeCsrf) {
    headers.set('X-CSRF-Token', readCsrfToken());
  }

  const controller = opts.timeoutMs ? new AbortController() : null;
  let timer: number | undefined;
  if (controller && opts.timeoutMs) {
    timer = window.setTimeout(() => {
      controller.abort();
    }, opts.timeoutMs);
  }

  const signal = opts.signal ?? controller?.signal;

  try {
    return await fetch(`/api${path.startsWith('/') ? path : `/${path}`}`, {
      method: opts.method ?? 'GET',
      headers,
      credentials: opts.credentials ?? 'same-origin',
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal,
    });
  } finally {
    if (timer !== undefined) {
      window.clearTimeout(timer);
    }
  }
}

async function toApiError(res: Response): Promise<ApiError> {
  let message = `Request failed (${String(res.status)})`;
  let code: string | undefined;
  let fieldErrors: Record<string, string> | undefined;
  try {
    const data = (await res.json()) as Record<string, unknown>;
    if (typeof data.error === 'string' && data.error) {
      message = data.error;
    } else if (typeof data.message === 'string' && data.message) {
      message = data.message;
    }
    if (typeof data.code === 'string') code = data.code;
    if (data.fieldErrors && typeof data.fieldErrors === 'object') {
      fieldErrors = data.fieldErrors as Record<string, string>;
    }
  } catch {
    // Keep default message for non-JSON error responses
  }
  return new ApiError(res.status, message, { code, fieldErrors });
}

export async function apiFetch<T>(path: string, opts: ApiOptions<T>): Promise<T> {
  let res = await sendRequest(path, opts);
  if (res.status === 401 && !opts.noRefresh) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await sendRequest(path, opts);
    } else {
      accessToken = null;
      onUnauthorizedHandler?.();
    }
  }

  if (!res.ok) {
    throw await toApiError(res);
  }

  if (res.status === 204) {
    return opts.schema.parse(undefined);
  }

  const json: unknown = await res.json();
  const parsed = opts.schema.safeParse(json);
  if (!parsed.success) {
    const issueSummary = parsed.error.issues
      .map((i) => `${i.path.join('.') || 'root'}: ${i.message}`)
      .join('; ');
    if (import.meta.env.DEV) {
      console.error(`Zod validation failed for ${path}: ${issueSummary}`);
    }
    throw new ApiSchemaError(path, issueSummary);
  }
  return parsed.data;
}
