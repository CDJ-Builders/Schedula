import { z } from 'zod';
import { apiFetch } from './client';
import {
  ScheduleEventSchema,
  ScheduleEventsListSchema,
  ScheduleSchema,
  SchedulesListSchema,
  VoidSchema,
} from './schemas/schedule';

export const schedulesApi = {
  list(view: 'full' | 'weekly' | 'summary' = 'full', signal?: AbortSignal) {
    return apiFetch(`/schedules?view=${view}`, {
      schema: SchedulesListSchema,
      signal,
    });
  },
  create(body: Record<string, unknown>) {
    return apiFetch('/schedules', {
      method: 'POST',
      body,
      schema: ScheduleSchema,
    });
  },
  update(scheduleId: string, body: Record<string, unknown>) {
    return apiFetch(`/schedules/${encodeURIComponent(scheduleId)}`, {
      method: 'PUT',
      body,
      schema: ScheduleSchema,
    });
  },
  remove(scheduleId: string) {
    return apiFetch(`/schedules/${encodeURIComponent(scheduleId)}`, {
      method: 'DELETE',
      schema: VoidSchema,
    });
  },
  recommend(scheduleId: string, body: Record<string, unknown>) {
    return apiFetch(`/schedules/${encodeURIComponent(scheduleId)}/recommendations`, {
      method: 'POST',
      body,
      schema: z.record(z.unknown()),
    });
  },
  listEvents(scheduleId: string, signal?: AbortSignal) {
    return apiFetch(`/schedules/${encodeURIComponent(scheduleId)}/events`, {
      schema: ScheduleEventsListSchema,
      signal,
    });
  },
  createEvent(scheduleId: string, body: Record<string, unknown>) {
    return apiFetch(`/schedules/${encodeURIComponent(scheduleId)}/events`, {
      method: 'POST',
      body,
      schema: ScheduleEventSchema,
    });
  },
  updateEvent(eventId: string, body: Record<string, unknown>) {
    return apiFetch(`/events/${encodeURIComponent(eventId)}`, {
      method: 'PUT',
      body,
      schema: ScheduleEventSchema,
    });
  },
  deleteEvent(eventId: string) {
    return apiFetch(`/events/${encodeURIComponent(eventId)}`, {
      method: 'DELETE',
      schema: VoidSchema,
    });
  },
};
