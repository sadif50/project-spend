import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  kind: z.enum(["personal", "freelance", "business"]),
  currency: z.string().length(3).default("USD"),
  timezone: z.string().default("UTC"),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
