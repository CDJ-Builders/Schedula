import { z } from 'zod';

export const CourseBlockSchema = z
  .object({
    id: z.union([z.string(), z.number()]).optional(),
    title: z.string().optional(),
    weekdays: z.array(z.string()).optional(),
    start_time: z.string().optional(),
    end_time: z.string().optional(),
    modality: z.string().optional(),
    room: z.string().nullable().optional(),
    instructor: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    notes: z.string().nullable().optional(),
  })
  .passthrough();

export type CourseBlock = z.infer<typeof CourseBlockSchema>;

export const ScheduleEventSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    title: z.string().optional(),
    start_at: z.string(),
    end_at: z.string(),
  })
  .passthrough();

export type ScheduleEvent = z.infer<typeof ScheduleEventSchema>;

export const ScheduleSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    name: z.string(),
    blocks: z.array(CourseBlockSchema).optional(),
    events: z.array(ScheduleEventSchema).optional(),
  })
  .passthrough();

export type Schedule = z.infer<typeof ScheduleSchema>;

export const SchedulesListSchema = z.array(ScheduleSchema);
export const ScheduleEventsListSchema = z.array(ScheduleEventSchema);
export const VoidSchema = z.undefined();
