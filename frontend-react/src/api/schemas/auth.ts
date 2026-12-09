import { z } from 'zod';

export const UserSchema = z
  .object({
    user_id: z.union([z.number(), z.string()]),
    name: z.string().nullable().optional(),
    email: z.string().email(),
    access: z.string().optional(),
    role: z.string().optional(),
    needsAgeAttestation: z.boolean().optional(),
  })
  .passthrough();

export type User = z.infer<typeof UserSchema>;

export const LoginResponseSchema = z
  .object({
    token: z.string().min(1),
    needsAgeAttestation: z.boolean().optional(),
    user: UserSchema,
  })
  .passthrough();

export type LoginResponse = z.infer<typeof LoginResponseSchema>;

export const SignupResponseSchema = z
  .object({
    alreadySent: z.boolean(),
    message: z.string(),
    devPin: z.string().optional(),
  })
  .passthrough();

export const VerifySignupResponseSchema = z
  .object({
    user_id: z.union([z.number(), z.string()]),
  })
  .passthrough();

export const MessageResponseSchema = z
  .object({
    message: z.string(),
  })
  .passthrough();

export const RuntimeConfigSchema = z
  .object({
    localDevMode: z.boolean(),
  })
  .passthrough();
