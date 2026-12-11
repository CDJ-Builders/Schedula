import { z } from 'zod';

export const AdminMetaSchema = z
  .object({
    environment: z.string().optional(),
    version: z.string().optional(),
    commit: z.string().optional(),
    role: z.string().optional(),
  })
  .passthrough();

export const AdminHealthSchema = z
  .object({
    status: z.string(),
    checks: z.record(z.unknown()).optional(),
  })
  .passthrough();

export const AdminDashboardSchema = z
  .object({
    overview: z.record(z.unknown()).optional(),
    health: AdminHealthSchema.optional(),
  })
  .passthrough();

export const AdminPagedListSchema = z
  .object({
    items: z.array(z.record(z.unknown())).optional(),
    rows: z.array(z.record(z.unknown())).optional(),
    total: z.number().optional(),
  })
  .passthrough();

export const AdminActionResponseSchema = z
  .object({
    message: z.string().optional(),
  })
  .passthrough();
