import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { apiFetch, setAccessToken } from '../api/client';
import { validateNextPath } from '../features/auth/validateNext';
import { AuthProvider, useAuth } from './AuthContext';

let refreshCalls = 0;

const server = setupServer(
  http.post('/api/refresh', () => {
    refreshCalls += 1;
    return HttpResponse.json({ token: 'fresh-access-token' });
  }),
  http.get('/api/user-session', () =>
    HttpResponse.json({
      user_id: 42,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      role: 'user',
    }),
  ),
  http.post('/api/logout', () => HttpResponse.json({ message: 'Logged out' })),
);

beforeAll(() => {
  server.listen();
});
afterEach(() => {
  refreshCalls = 0;
  setAccessToken(null);
  document.cookie = 'schedula_csrf=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  server.resetHandlers();
});
beforeEach(() => {
  document.cookie = 'schedula_csrf=test-csrf; path=/';
});
afterAll(() => {
  server.close();
});

function AuthProbe() {
  const { status, user } = useAuth();
  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="email">{user?.email ?? 'none'}</span>
    </div>
  );
}

function renderWithAuth() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe('AuthContext & apiFetch', () => {
  it('bootstraps session when refresh cookie succeeds', async () => {
    renderWithAuth();
    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
    });
    expect(screen.getByTestId('email')).toHaveTextContent('ada@example.com');
  });

  it('transitions to anonymous when refresh fails on bootstrap', async () => {
    server.use(
      http.post('/api/refresh', () => HttpResponse.json({ error: 'No cookie' }, { status: 401 })),
    );
    renderWithAuth();
    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('anonymous');
    });
    expect(screen.getByTestId('email')).toHaveTextContent('none');
  });

  it('retries once after 401 and deduplicates concurrent refreshes', async () => {
    setAccessToken('expired-token');
    let protectedCalls = 0;
    server.use(
      http.get('/api/protected-check', ({ request }) => {
        protectedCalls += 1;
        const auth = request.headers.get('Authorization');
        if (auth === 'Bearer fresh-access-token') {
          return HttpResponse.json({ ok: true });
        }
        return HttpResponse.json({ error: 'Expired' }, { status: 401 });
      }),
    );

    const Schema = z.object({ ok: z.boolean() });
    const [a, b] = await Promise.all([
      apiFetch('/protected-check', { schema: Schema }),
      apiFetch('/protected-check', { schema: Schema }),
    ]);

    expect(a.ok).toBe(true);
    expect(b.ok).toBe(true);
    expect(refreshCalls).toBe(1);
    expect(protectedCalls).toBe(4);
  });

  it('logs out when refresh fails during 401 retry', async () => {
    renderWithAuth();
    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
    });

    server.use(
      http.get('/api/protected-fail', () => HttpResponse.json({ error: 'Expired' }, { status: 401 })),
      http.post('/api/refresh', () => HttpResponse.json({ error: 'Revoked' }, { status: 401 })),
    );

    await expect(
      apiFetch('/protected-fail', { schema: z.object({ ok: z.boolean() }) }),
    ).rejects.toThrow();

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('anonymous');
    });
  });

  it('clears auth state on cross-tab BroadcastChannel logout', async () => {
    const originalBC = globalThis.BroadcastChannel;
    const listeners: Array<(e: MessageEvent<{ type?: string }>) => void> = [];
    class MockBC {
      onmessage: ((e: MessageEvent<{ type?: string }>) => void) | null = null;
      constructor() {
        listeners.push((e) => this.onmessage?.(e));
      }
      postMessage() {}
      close() {}
    }
    globalThis.BroadcastChannel = MockBC as unknown as typeof BroadcastChannel;

    try {
      renderWithAuth();
      await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
    });
      listeners.forEach((fn) => {
        fn(new MessageEvent('message', { data: { type: 'logout' } }));
      });
      await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('anonymous');
    });
    } finally {
      globalThis.BroadcastChannel = originalBC;
    }
  });

  it('validates next redirect paths against open redirects', () => {
    expect(validateNextPath('/builder?schedule=1')).toBe('/builder?schedule=1');
    expect(validateNextPath('//evil.example.com')).toBe('/home');
    expect(validateNextPath('https://evil.example.com')).toBe('/home');
    expect(validateNextPath('javascript:alert(1)')).toBe('/home');
    expect(validateNextPath('relative/path')).toBe('/home');
    expect(validateNextPath(null)).toBe('/home');
  });
});
