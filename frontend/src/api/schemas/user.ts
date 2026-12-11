import { z } from 'zod';
import { UserSchema } from './auth';

export const PreferencesSchema = z
  .object({
    break_duration: z.number().optional(),
    back_to_back_tolerance: z.number().optional(),
    preferred_start: z.string().nullable().optional(),
    preferred_end: z.string().nullable().optional(),
    availability: z.record(z.unknown()).optional(),
  })
  .passthrough();

export type Preferences = z.infer<typeof PreferencesSchema>;

export const ProfileUpdateResponseSchema = z
  .object({
    message: z.string(),
    user: UserSchema,
  })
  .passthrough();
