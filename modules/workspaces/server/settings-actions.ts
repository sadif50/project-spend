"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/database/prisma";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

export async function updateWorkspaceAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const workspaceId = formData.get("workspaceId") as string | null;
  if (!workspaceId) return;

  const resolvedWorkspaceId = await resolveWorkspaceIdForUser(session.user.id, workspaceId);
  if (!resolvedWorkspaceId) redirect("/onboarding");

  const name = (formData.get("name") as string | null)?.trim() ?? "";
  const currency = ((formData.get("currency") as string | null) ?? "").toUpperCase().trim();
  const timezone = (formData.get("timezone") as string | null)?.trim() || "UTC";

  if (name.length < 2 || currency.length !== 3) {
    redirect(`/settings?workspaceId=${resolvedWorkspaceId}`);
  }

  // updateMany with ownerId guard so only the workspace owner can rename it
  await prisma.workspace.updateMany({
    where: { id: resolvedWorkspaceId, ownerId: session.user.id },
    data: { name, currency, timezone },
  });

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  redirect(`/settings?workspaceId=${resolvedWorkspaceId}`);
}
