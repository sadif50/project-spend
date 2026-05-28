"use server";

import { redirect } from "next/navigation";

import { auth } from "@/server/auth";
import { createWorkspaceWithDefaults } from "@/modules/workspaces/server/onboarding";
import { workspaceOnboardingSchema } from "@/modules/workspaces/schemas/onboarding.schema";

export type WorkspaceOnboardingState = {
  error?: string;
  fieldErrors?: {
    name?: string[];
    kind?: string[];
    currency?: string[];
    timezone?: string[];
  };
};

export async function createWorkspaceOnboardingAction(
  _prevState: WorkspaceOnboardingState,
  formData: FormData,
): Promise<WorkspaceOnboardingState> {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      error: "You must be signed in to create a workspace.",
    };
  }

  const parsed = workspaceOnboardingSchema.safeParse({
    name: formData.get("name"),
    kind: formData.get("kind"),
    currency: formData.get("currency"),
    timezone: formData.get("timezone"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let workspaceId: string;

  try {
    const workspace = await createWorkspaceWithDefaults(session.user.id, parsed.data);
    workspaceId = workspace.id;
  } catch {
    return {
      error: "Unable to create workspace right now. Please try again.",
    };
  }

  redirect(`/expenses?workspaceId=${workspaceId}`);
}
