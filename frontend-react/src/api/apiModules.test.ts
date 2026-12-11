import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { authApi } from './auth.api';
import { queryKeys } from './keys';
import { schedulesApi } from './schedules.api';
import { reviewsApi, teamsApi } from './teams.api';
import { userApi } from './user.api';

const server = setupServer(
  http.get('/api/runtime-config', () => HttpResponse.json({ localDevMode: true })),
  http.post('/api/login', () =>
    HttpResponse.json({
      token: 't1',
      user: { user_id: 1, email: 'a@b.com' },
    }),
  ),
  http.post('/api/signup', () =>
    HttpResponse.json({ alreadySent: false, message: 'Sent', devPin: '123456' }),
  ),
  http.post('/api/resend-signup-pin', () => HttpResponse.json({ message: 'Resent' })),
  http.post('/api/verify-signup', () => HttpResponse.json({ user_id: 1 }, { status: 201 })),
  http.post('/api/confirm-attestation', () => HttpResponse.json({ confirmed: true })),
  http.post('/api/forgot-password', () => HttpResponse.json({ message: 'Sent' })),
  http.post('/api/resend-reset-pin', () => HttpResponse.json({ message: 'Resent' })),
  http.post('/api/reset-password', () => HttpResponse.json({ message: 'Reset' })),
  http.get('/api/user-session', () => HttpResponse.json({ user_id: 1, email: 'a@b.com' })),
  http.put('/api/user/profile', () =>
    HttpResponse.json({ message: 'Updated', user: { user_id: 1, email: 'a@b.com' } }),
  ),
  http.delete('/api/user/profile', () => HttpResponse.json({ message: 'Deleted' })),
  http.get('/api/preferences', () => HttpResponse.json({ break_duration: 15 })),
  http.put('/api/preferences', () => HttpResponse.json({ break_duration: 30 })),
  http.get('/api/schedules', () => HttpResponse.json([{ id: 1, name: 'Fall' }])),
  http.post('/api/schedules', () => HttpResponse.json({ id: 2, name: 'Spring' })),
  http.put('/api/schedules/2', () => HttpResponse.json({ id: 2, name: 'Spring 2' })),
  http.delete('/api/schedules/2', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/schedules/1/recommendations', () => HttpResponse.json({ candidates: [] })),
  http.get('/api/schedules/1/events', () => HttpResponse.json([])),
  http.post('/api/schedules/1/events', () =>
    HttpResponse.json({ id: 9, start_at: '2026-01-01', end_at: '2026-01-01' }),
  ),
  http.put('/api/events/9', () =>
    HttpResponse.json({ id: 9, start_at: '2026-01-01', end_at: '2026-01-01' }),
  ),
  http.delete('/api/events/9', () => new HttpResponse(null, { status: 204 })),
  http.get('/api/teams', () => HttpResponse.json([{ id: 5, name: 'Capstone' }])),
  http.post('/api/teams', () => HttpResponse.json({ id: 6, name: 'Lab' })),
  http.post('/api/teams/join', () => HttpResponse.json({ id: 6, name: 'Lab' })),
  http.get('/api/teams/5', () => HttpResponse.json({ id: 5, name: 'Capstone' })),
  http.get('/api/teams/5/week', () => HttpResponse.json({ proposals: [] })),
  http.post('/api/teams/5/recommendations', () => HttpResponse.json({ candidates: [] })),
  http.put('/api/teams/5/shared-schedule', () => HttpResponse.json({ ok: true })),
  http.put('/api/teams/5', () => HttpResponse.json({ ok: true })),
  http.post('/api/teams/5/group-code', () => HttpResponse.json({ code: 'ABC123' })),
  http.put('/api/teams/5/members/1', () => HttpResponse.json({ ok: true })),
  http.delete('/api/teams/5/members/1', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/teams/5/leave', () => HttpResponse.json({ ok: true })),
  http.delete('/api/teams/5', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/teams/5/proposals', () => HttpResponse.json({ id: 1 })),
  http.post('/api/teams/5/proposals/1/responses', () => HttpResponse.json({ ok: true })),
  http.post('/api/reviews', () =>
    HttpResponse.json({ review: { id: 1, created_at: '2026-12-09' } }, { status: 201 }),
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

describe('API modules and query keys', () => {
  it('builds deterministic query keys', () => {
    expect(queryKeys.schedules('summary')).toEqual(['schedules', 'summary']);
    expect(queryKeys.teamWeek('5')).toEqual(['teams', '5', 'week']);
  });

  it('exercises authApi, userApi, schedulesApi, teamsApi, and reviewsApi', async () => {
    expect((await authApi.getRuntimeConfig()).localDevMode).toBe(true);
    expect((await authApi.login('a@b.com', 'Pass123')).token).toBe('t1');
    expect(
      (await authApi.signup({ email: 'a@b.com', password: 'p', ageConfirmed: true, termsAccepted: true }))
        .devPin,
    ).toBe('123456');
    await authApi.resendSignupPin('a@b.com');
    await authApi.verifySignup('a@b.com', '123456');
    await authApi.confirmAttestation();
    await authApi.forgotPassword('a@b.com');
    await authApi.resendResetPin('a@b.com');
    await authApi.resetPassword({ email: 'a@b.com', pin: '123456', password: 'New123' });

    expect((await userApi.getSession()).email).toBe('a@b.com');
    await userApi.updateProfile({ display_name: 'Ada' });
    expect((await userApi.getPreferences()).break_duration).toBe(15);
    await userApi.updatePreferences({ break_duration: 30 });
    await userApi.deleteProfile();

    expect(await schedulesApi.list('full')).toHaveLength(1);
    await schedulesApi.create({ name: 'Spring' });
    await schedulesApi.update('2', { name: 'Spring 2' });
    await schedulesApi.recommend('1', {});
    await schedulesApi.listEvents('1');
    await schedulesApi.createEvent('1', {});
    await schedulesApi.updateEvent('9', {});
    await schedulesApi.deleteEvent('9');
    await schedulesApi.remove('2');

    expect(await teamsApi.list()).toHaveLength(1);
    await teamsApi.create({ name: 'Lab' });
    await teamsApi.join('ABC');
    await teamsApi.get('5');
    await teamsApi.getWeek('5');
    await teamsApi.recommend('5', {});
    await teamsApi.updateSharedSchedule('5', '1');
    await teamsApi.updateName('5', 'Cap');
    await teamsApi.regenerateGroupCode('5');
    await teamsApi.updateMemberRole('5', '1', 'admin');
    await teamsApi.removeMember('5', '1');
    await teamsApi.leave('5');
    await teamsApi.remove('5');
    await teamsApi.createProposal('5', {});
    await teamsApi.respondToProposal('5', '1', 'accept');

    expect((await reviewsApi.submit('Great app')).review.id).toBe(1);
  });
});
