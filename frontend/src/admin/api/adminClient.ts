import { z } from 'zod';
import {
  AdminActionResponseSchema,
  AdminDashboardSchema,
  AdminHealthSchema,
  AdminMetaSchema,
  AdminPagedListSchema,
} from './adminSchemas';

let adminToken: string | null = null;
let refreshing: Promise<string | null> | null = null;

export function setAdminToken(token: string | null): void {
  adminToken = token;
}

function readCsrfCookie(): string {
  if (typeof document === 'undefined') return '';
  const match = /(?:^|;\s*)schedula_csrf=([^;]+)/.exec(document.cookie);
  return match?.[1] ? decodeURIComponent(match[1]) : '';
}

export async function refreshAdminToken(): Promise<string | null> {
  refreshing ??= (async () => {
    try {
      const res = await fetch('/api/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'X-CSRF-Token': readCsrfCookie(),
        },
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { token?: unknown };
      if (typeof data.token !== 'string' || !data.token) return null;
      adminToken = data.token;
      return adminToken;
    } catch {
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

async function adminFetch<T>(
  path: string,
  schema: z.ZodType<T>,
  opts?: { method?: string; body?: unknown; timeoutMs?: number },
): Promise<T> {
  const send = async () => {
    const headers = new Headers();
    headers.set('Accept', 'application/json');
    if (adminToken) headers.set('Authorization', `Bearer ${adminToken}`);
    if (opts?.body !== undefined) headers.set('Content-Type', 'application/json');
    const requestPromise = fetch(`/api${path}`, {
      method: opts?.method ?? 'GET',
      headers,
      body: opts?.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
    if (!opts?.timeoutMs) return requestPromise;
    let timer: number | undefined;
    const timeoutPromise = new Promise<never>((_resolve, reject) => {
      timer = window.setTimeout(() => {
        reject(new Error('Admin request timed out.'));
      }, opts.timeoutMs);
    });
    try {
      return await Promise.race([requestPromise, timeoutPromise]);
    } finally {
      if (timer !== undefined) window.clearTimeout(timer);
    }
  };

  let res = await send();
  if (res.status === 401) {
    const refreshed = await refreshAdminToken();
    if (refreshed) res = await send();
  }
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: unknown };
    throw new Error(
      typeof errBody.error === 'string' ? errBody.error : `Admin request failed (${String(res.status)})`,
    );
  }
  return schema.parse(await res.json());
}

export const adminApi = {
  getMeta() {
    return adminFetch('/admin/meta', AdminMetaSchema, { timeoutMs: 10000 });
  },
  getHealth() {
    return adminFetch('/admin/health', AdminHealthSchema);
  },
  getDashboard() {
    return adminFetch('/admin/dashboard', AdminDashboardSchema, { timeoutMs: 10000 });
  },
  getAudit(page = 1, limit = 25) {
    return adminFetch(`/admin/audit?page=${String(page)}&limit=${String(limit)}`, AdminPagedListSchema);
  },
  getErrors(page = 1, limit = 25) {
    return adminFetch(
      `/admin/logs/errors?page=${String(page)}&limit=${String(limit)}`,
      AdminPagedListSchema,
    );
  },
  updateUserRole(userId: string, role: string, password: string) {
    return adminFetch(`/admin/access/users/${encodeURIComponent(userId)}/role`, AdminActionResponseSchema, {
      method: 'PATCH',
      body: { role, password },
    });
  },
  pruneLogs(password: string) {
    return adminFetch('/admin/maintenance/prune-logs', AdminActionResponseSchema, {
      method: 'POST',
      body: { password },
    });
  },
  clearExpiredSessions(password: string) {
    return adminFetch('/admin/maintenance/clear-expired-sessions', AdminActionResponseSchema, {
      method: 'POST',
      body: { password },
    });
  },
  async logout() {
    await fetch('/api/logout', {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-CSRF-Token': readCsrfCookie() },
    }).catch(() => undefined);
    adminToken = null;
  },
};
