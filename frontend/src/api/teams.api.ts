import { z } from 'zod';
import { apiFetch } from './client';
import { ReviewResponseSchema, TeamSchema, TeamsListSchema, VoidSchema } from './schemas/team';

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
  recommend(teamId: string, body: Record<string, unknown>) {
    return apiFetch(`/teams/${encodeURIComponent(teamId)}/recommendations`, {
      method: 'POST',
      body,
      schema: z.record(z.unknown()),
    });
  },
  updateSharedSchedule(teamId: string, scheduleId: string | null) {
    return apiFetch(`/teams/${encodeURIComponent(teamId)}/shared-schedule`, {
      method: 'PUT',
      body: { scheduleId },
      schema: z.record(z.unknown()),
    });
  },
  updateName(teamId: string, name: string) {
    return apiFetch(`/teams/${encodeURIComponent(teamId)}`, {
      method: 'PUT',
      body: { name },
      schema: z.record(z.unknown()),
    });
  },
  regenerateGroupCode(teamId: string) {
    return apiFetch(`/teams/${encodeURIComponent(teamId)}/group-code`, {
      method: 'POST',
      schema: z.record(z.unknown()),
    });
  },
  updateMemberRole(teamId: string, userId: string, role: string) {
    return apiFetch(
      `/teams/${encodeURIComponent(teamId)}/members/${encodeURIComponent(userId)}`,
      {
        method: 'PUT',
        body: { role },
        schema: z.record(z.unknown()),
      },
    );
  },
  removeMember(teamId: string, userId: string) {
    return apiFetch(
      `/teams/${encodeURIComponent(teamId)}/members/${encodeURIComponent(userId)}`,
      {
        method: 'DELETE',
        schema: VoidSchema,
      },
    );
  },
  leave(teamId: string) {
    return apiFetch(`/teams/${encodeURIComponent(teamId)}/leave`, {
      method: 'POST',
      schema: z.record(z.unknown()),
    });
  },
  remove(teamId: string) {
    return apiFetch(`/teams/${encodeURIComponent(teamId)}`, {
      method: 'DELETE',
      schema: VoidSchema,
    });
  },
  createProposal(teamId: string, body: Record<string, unknown>) {
    return apiFetch(`/teams/${encodeURIComponent(teamId)}/proposals`, {
      method: 'POST',
      body,
      schema: z.record(z.unknown()),
    });
  },
  respondToProposal(teamId: string, proposalId: string, response: 'accept' | 'reject') {
    return apiFetch(
      `/teams/${encodeURIComponent(teamId)}/proposals/${encodeURIComponent(proposalId)}/responses`,
      {
        method: 'POST',
        body: { response },
        schema: z.record(z.unknown()),
      },
    );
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
