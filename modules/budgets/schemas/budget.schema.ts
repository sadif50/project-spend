import { z } from "zod";

export const createBudgetSchema = z.object({
  workspaceId: z.string().cuid(),
  name: z.string().min(2).max(120),
  period: z.enum(["MONTHLY", "QUARTERLY", "YEARLY", "CUSTOM"]).default("MONTHLY"),
  amount: z.number().positive(),
  startsAt: z.date(),
  endsAt: z.date().optional(),
  alertPercent: z.number().int().min(1).max(100).default(80),
  categoryId: z.string().cuid().optional(),
  projectId: z.string().cuid().optional(),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
