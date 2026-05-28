import { z } from "zod";

export const createRecurringExpenseSchema = z.object({
  workspaceId: z.string().cuid(),
  title: z.string().min(2).max(140),
  amount: z.number().positive(),
  currency: z.string().length(3),
  type: z.enum(["EXPENSE", "INCOME", "TRANSFER"]).default("EXPENSE"),
  categoryId: z.string().cuid().optional(),
  projectId: z.string().cuid().optional(),
  paymentMethod: z.string().max(60).optional(),
  notes: z.string().max(2000).optional(),
  frequency: z.enum(["WEEKLY", "MONTHLY", "YEARLY"]),
  interval: z.number().int().min(1).default(1),
  dayOfWeek: z.number().int().min(0).max(6).optional(),
  dayOfMonth: z.number().int().min(1).max(31).optional(),
  monthOfYear: z.number().int().min(1).max(12).optional(),
  timezone: z.string().default("UTC"),
  startDate: z.date(),
  endDate: z.date().optional(),
  autoGenerate: z.boolean().default(true),
});

export type CreateRecurringExpenseInput = z.infer<typeof createRecurringExpenseSchema>;
