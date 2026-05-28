import { z } from "zod";

export const expenseTypeSchema = z.enum(["EXPENSE", "INCOME", "TRANSFER"]);

const optionalCuidSchema = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) {
      return undefined;
    }

    return value;
  },
  z.string().cuid().optional(),
);

const optionalTextSchema = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) {
      return undefined;
    }

    return value;
  },
  z.string().max(2000).optional(),
);

export const createExpenseSchema = z.object({
  workspaceId: z.string().cuid(),
  title: z.string().trim().min(2).max(140),
  amount: z.coerce.number().positive(),
  currency: z
    .string()
    .trim()
    .transform((value) => value.toUpperCase())
    .pipe(z.string().length(3)),
  type: expenseTypeSchema,
  categoryId: optionalCuidSchema,
  projectId: optionalCuidSchema,
  paymentMethod: z.preprocess(
    (value) => {
      if (value === "" || value === null || value === undefined) {
        return undefined;
      }

      return value;
    },
    z.string().max(60).optional(),
  ),
  date: z.coerce.date(),
  notes: optionalTextSchema,
  tagsText: z.array(z.string().min(1).max(30)).default([]),
  attachmentIds: z.array(z.string().cuid()).optional(),
  isRecurring: z.boolean().default(false),
});

export const updateExpenseSchema = createExpenseSchema
  .omit({ workspaceId: true, attachmentIds: true })
  .partial()
  .extend({
    categoryId: z.preprocess(
      (value) => {
        if (value === "") {
          return null;
        }

        return value;
      },
      z.string().cuid().nullable().optional(),
    ),
    projectId: z.preprocess(
      (value) => {
        if (value === "") {
          return null;
        }

        return value;
      },
      z.string().cuid().nullable().optional(),
    ),
    paymentMethod: z.preprocess(
      (value) => {
        if (value === "") {
          return null;
        }

        return value;
      },
      z.string().max(60).nullable().optional(),
    ),
    notes: z.preprocess(
      (value) => {
        if (value === "") {
          return null;
        }

        return value;
      },
      z.string().max(2000).nullable().optional(),
    ),
  });

export const expenseFiltersSchema = z.object({
  workspaceId: z.string().cuid(),
  search: z.string().trim().optional(),
  type: expenseTypeSchema.optional(),
  categoryId: optionalCuidSchema,
  projectId: optionalCuidSchema,
  minAmount: z.coerce.number().nonnegative().optional(),
  maxAmount: z.coerce.number().nonnegative().optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  paymentMethod: z.string().optional(),
  tags: z.array(z.string()).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(["date", "amount", "title", "createdAt"]).default("date"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ExpenseFiltersInput = z.infer<typeof expenseFiltersSchema>;
