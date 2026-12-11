import { z } from 'zod';

export const TeamSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    name: z.string(),
    role: z.string().optional(),
    group_code: z.string().optional(),
  })
  .passthrough();

export type Team = z.infer<typeof TeamSchema>;

export const TeamsListSchema = z.array(TeamSchema);
export const VoidSchema = z.undefined();

export const ProposalSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    title: z.string(),
    status: z.string().optional(),
  })
  .passthrough();

export type Proposal = z.infer<typeof ProposalSchema>;

export const ReviewResponseSchema = z
  .object({
    review: z
      .object({
        id: z.union([z.string(), z.number()]),
        created_at: z.string(),
      })
      .passthrough(),
  })
  .passthrough();
