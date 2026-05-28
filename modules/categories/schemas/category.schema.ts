import { z } from "zod";

export const createCategorySchema = z.object({
  workspaceId: z.string().cuid(),
  parentId: z.string().cuid().optional(),
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  color: z.string().optional(),
  icon: z.string().optional(),
  monthlyLimit: z.number().nonnegative().optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
