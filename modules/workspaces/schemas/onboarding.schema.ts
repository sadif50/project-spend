import { z } from "zod";

export const workspaceOnboardingSchema = z.object({
  name: z.string().trim().min(2).max(100),
  kind: z.enum(["personal", "freelance", "business"]).default("personal"),
  currency: z
    .string()
    .trim()
    .transform((value) => value.toUpperCase())
    .pipe(z.string().length(3)),
  timezone: z.string().trim().min(1).default("UTC"),
});

export type WorkspaceOnboardingInput = z.infer<typeof workspaceOnboardingSchema>;
