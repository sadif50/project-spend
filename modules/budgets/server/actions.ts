"use server";

import { redirect } from "next/navigation";

import { prisma } from "@/database/prisma";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";
import { invalidateBudgetMutationFromAction } from "@/server/cache/invalidate";

function parseDate(value: FormDataEntryValue | null): Date | undefined {
  if (typeof value !== "string" || value.trim().length === 0) return undefined;
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? undefined : parsed;
}

function parseOptionalCuid(value: FormDataEntryValue | null): string | undefined {
  if (typeof value !== "string" || value.trim().length === 0) return undefined;
  return value.trim();
}

export async function createBudgetAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const workspaceId = formData.get("workspaceId");
  if (typeof workspaceId !== "string") return;

  const resolvedWorkspaceId = await resolveWorkspaceIdForUser(session.user.id, workspaceId);
  if (!resolvedWorkspaceId) redirect("/onboarding");

  const name = (formData.get("name") as string | null)?.trim() ?? "";
  const amount = Number(formData.get("amount"));

  if (name.length < 2 || amount <= 0) {
    redirect(`/budgets?workspaceId=${resolvedWorkspaceId}`);
  }

  const period = (formData.get("period") as string | null) ?? "MONTHLY";
  const startsAt = parseDate(formData.get("startsAt")) ?? new Date();
  const endsAt = parseDate(formData.get("endsAt"));
  const alertPercent = Math.max(1, Math.min(100, Number(formData.get("alertPercent")) || 80));
  const categoryId = parseOptionalCuid(formData.get("categoryId"));
  const projectId = parseOptionalCuid(formData.get("projectId"));

  const budget = await prisma.budget.create({
    data: {
      workspaceId: resolvedWorkspaceId,
      name,
      period: period as "MONTHLY" | "QUARTERLY" | "YEARLY" | "CUSTOM",
      amount,
      startsAt,
      endsAt,
      alertPercent,
      categoryId,
      projectId,
    },
    select: { id: true, categoryId: true, projectId: true },
  });

  invalidateBudgetMutationFromAction({
    workspaceId: resolvedWorkspaceId,
    categoryId: budget.categoryId,
    projectId: budget.projectId,
  });

  redirect(`/budgets?workspaceId=${resolvedWorkspaceId}`);
}

export async function deleteBudgetAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const workspaceId = formData.get("workspaceId") as string | null;
  const id = formData.get("id") as string | null;
  if (!workspaceId || !id) return;

  const resolvedWorkspaceId = await resolveWorkspaceIdForUser(session.user.id, workspaceId);
  if (!resolvedWorkspaceId) redirect("/onboarding");

  const budget = await prisma.budget.findUnique({
    where: { id },
    select: { id: true, workspaceId: true, categoryId: true, projectId: true },
  });

  if (!budget || budget.workspaceId !== resolvedWorkspaceId) {
    redirect(`/budgets?workspaceId=${resolvedWorkspaceId}`);
  }

  await prisma.budget.delete({ where: { id } });

  invalidateBudgetMutationFromAction({
    workspaceId: resolvedWorkspaceId,
    categoryId: budget.categoryId,
    projectId: budget.projectId,
  });

  redirect(`/budgets?workspaceId=${resolvedWorkspaceId}`);
}
