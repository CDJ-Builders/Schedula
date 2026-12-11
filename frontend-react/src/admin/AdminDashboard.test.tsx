import { render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { AdminDashboard } from './AdminDashboard';

const server = setupServer(
  http.post('/api/refresh', () => HttpResponse.json({ token: 'admin-token' })),
  http.get('/api/admin/meta', () =>
    HttpResponse.json({ environment: 'test', version: '1.0.0', role: 'super_admin' }),
  ),
  http.get('/api/admin/dashboard', () =>
    HttpResponse.json({ health: { status: 'ok' }, overview: {} }),
  ),
);

beforeAll(() => {
  server.listen();
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});

describe('AdminDashboard', () => {
  it('renders dashboard KPIs when admin access is granted', async () => {
    render(<AdminDashboard />);
    await waitFor(() => {
      expect(screen.getByText('super_admin')).toBeInTheDocument();
    });
    expect(screen.getByText('1.0.0')).toBeInTheDocument();
  });

  it('shows access denied when meta returns 403', async () => {
    server.use(
      http.get('/api/admin/meta', () =>
        HttpResponse.json({ error: 'Forbidden' }, { status: 403 }),
      ),
    );
    render(<AdminDashboard />);
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Forbidden');
    });
  });
});
