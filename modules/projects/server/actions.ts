"use server";

import { redirect } from "next/navigation";

import { prisma } from "@/database/prisma";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";
import { invalidateProjectMutationFromAction } from "@/server/cache/invalidate";

function toOptionalNumber(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || value.trim().length === 0) {
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return undefined;
  }

  return parsed;
}

export async function createProjectAction(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const workspaceId = formData.get("workspaceId");
  if (typeof workspaceId !== "string") {
    return;
  }

  const resolvedWorkspaceId = await resolveWorkspaceIdForUser(session.user.id, workspaceId);
  if (!resolvedWorkspaceId) {
    redirect("/onboarding");
  }

  const nameValue = formData.get("name");
  const name = typeof nameValue === "string" ? nameValue.trim() : "";

  if (name.length < 2 || name.length > 120) {
    redirect(`/projects?workspaceId=${resolvedWorkspaceId}`);
  }

  const budget = toOptionalNumber(formData.get("budget"));

  const project = await prisma.project.create({
    data: {
      workspaceId: resolvedWorkspaceId,
      createdById: session.user.id,
      name,
      budget,
    },
    select: {
      id: true,
    },
  });

  invalidateProjectMutationFromAction({
    workspaceId: resolvedWorkspaceId,
    projectId: project.id,
  });

  redirect(`/projects?workspaceId=${resolvedWorkspaceId}`);
}

export async function updateProjectAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const workspaceId = formData.get("workspaceId") as string | null;
  const id = formData.get("id") as string | null;
  if (!workspaceId || !id) return;

  const resolvedWorkspaceId = await resolveWorkspaceIdForUser(session.user.id, workspaceId);
  if (!resolvedWorkspaceId) redirect("/onboarding");

  const existing = await prisma.project.findUnique({
    where: { id },
    select: { id: true, workspaceId: true },
  });
  if (!existing || existing.workspaceId !== resolvedWorkspaceId) {
    redirect(`/projects?workspaceId=${resolvedWorkspaceId}`);
  }

  const nameValue = formData.get("name");
  const name = typeof nameValue === "string" ? nameValue.trim() : "";
  if (name.length < 2 || name.length > 120) redirect(`/projects?workspaceId=${resolvedWorkspaceId}`);

  const budget = toOptionalNumber(formData.get("budget"));
  const statusValue = formData.get("status") as string | null;
  const validStatuses = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"];
  const status =
    typeof statusValue === "string" && validStatuses.includes(statusValue)
      ? (statusValue as "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED")
      : undefined;

  await prisma.project.update({
    where: { id },
    data: { name, budget: budget ?? null, ...(status ? { status } : {}) },
  });

  invalidateProjectMutationFromAction({ workspaceId: resolvedWorkspaceId, projectId: id });
  redirect(`/projects?workspaceId=${resolvedWorkspaceId}`);
}

export async function deleteProjectAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const workspaceId = formData.get("workspaceId") as string | null;
  const id = formData.get("id") as string | null;
  if (!workspaceId || !id) return;

  const resolvedWorkspaceId = await resolveWorkspaceIdForUser(session.user.id, workspaceId);
  if (!resolvedWorkspaceId) redirect("/onboarding");

  const existing = await prisma.project.findUnique({
    where: { id },
    select: { id: true, workspaceId: true },
  });
  if (!existing || existing.workspaceId !== resolvedWorkspaceId) {
    redirect(`/projects?workspaceId=${resolvedWorkspaceId}`);
  }

  await prisma.project.delete({ where: { id } });

  invalidateProjectMutationFromAction({ workspaceId: resolvedWorkspaceId, projectId: id });
  redirect(`/projects?workspaceId=${resolvedWorkspaceId}`);
}
