import { z } from "zod";

export const createProjectSchema = z.object({
  workspaceId: z.string().cuid(),
  name: z.string().min(2).max(120),
  description: z.string().max(500).optional(),
  status: z.enum(["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"]).default("ACTIVE"),
  budget: z.number().nonnegative().optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
