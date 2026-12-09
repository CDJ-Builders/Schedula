import { z } from 'zod';
import { apiFetch } from './client';
import { ReviewResponseSchema, TeamSchema, TeamsListSchema } from './schemas/team';

export const teamsApi = {
  list(signal?: AbortSignal) {
    return apiFetch('/teams', { schema: TeamsListSchema, signal });
  },
  create(body: { name: string }) {
    return apiFetch('/teams', { method: 'POST', body, schema: TeamSchema });
  },
  join(code: string) {
    return apiFetch('/teams/join', { method: 'POST', body: { code }, schema: TeamSchema });
  },
  get(teamId: string, signal?: AbortSignal) {
    return apiFetch(`/teams/${encodeURIComponent(teamId)}`, {
      schema: z.record(z.unknown()),
      signal,
    });
  },
  getWeek(teamId: string, signal?: AbortSignal) {
    return apiFetch(`/teams/${encodeURIComponent(teamId)}/week`, {
      schema: z.record(z.unknown()),
      signal,
    });
  },
};

export const reviewsApi = {
  submit(content: string) {
    return apiFetch('/reviews', {
      method: 'POST',
      body: { content },
      schema: ReviewResponseSchema,
    });
  },
};
