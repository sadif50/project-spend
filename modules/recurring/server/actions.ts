"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/database/prisma";
import { getNextOccurrence } from "@/modules/recurring/server/scheduler";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

function parseDate(value: FormDataEntryValue | null): Date | undefined {
  if (typeof value !== "string" || value.trim().length === 0) return undefined;
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? undefined : parsed;
}

function parseOptionalCuid(value: FormDataEntryValue | null): string | undefined {
  if (typeof value !== "string" || value.trim().length === 0) return undefined;
  return value.trim();
}

export async function createRecurringExpenseAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const workspaceId = formData.get("workspaceId");
  if (typeof workspaceId !== "string") return;

  const resolvedWorkspaceId = await resolveWorkspaceIdForUser(session.user.id, workspaceId);
  if (!resolvedWorkspaceId) redirect("/onboarding");

  const title = (formData.get("title") as string | null)?.trim() ?? "";
  const amount = Number(formData.get("amount"));
  const currency = ((formData.get("currency") as string | null) ?? "USD").toUpperCase().slice(0, 3) || "USD";
  const type = (formData.get("type") as string | null) ?? "EXPENSE";
  const frequency = formData.get("frequency") as string | null;
  const interval = Math.max(1, Number(formData.get("interval")) || 1);
  const startDate = parseDate(formData.get("startDate")) ?? new Date();
  const endDate = parseDate(formData.get("endDate"));
  const categoryId = parseOptionalCuid(formData.get("categoryId"));
  const projectId = parseOptionalCuid(formData.get("projectId"));
  const paymentMethod = (formData.get("paymentMethod") as string | null)?.trim() || undefined;
  const notes = (formData.get("notes") as string | null)?.trim() || undefined;

  const validFrequencies = ["WEEKLY", "MONTHLY", "YEARLY"];
  const validTypes = ["EXPENSE", "INCOME", "TRANSFER"];

  if (
    title.length < 2 ||
    amount <= 0 ||
    !frequency ||
    !validFrequencies.includes(frequency) ||
    !validTypes.includes(type)
  ) {
    redirect(`/recurring?workspaceId=${resolvedWorkspaceId}`);
  }

  const nextRunAt = getNextOccurrence({
    frequency: frequency as "WEEKLY" | "MONTHLY" | "YEARLY",
    interval,
    anchor: startDate,
  });

  await prisma.recurringExpense.create({
    data: {
      workspaceId: resolvedWorkspaceId,
      title,
      amount,
      currency,
      type: type as "EXPENSE" | "INCOME" | "TRANSFER",
      frequency: frequency as "WEEKLY" | "MONTHLY" | "YEARLY",
      interval,
      startDate,
      endDate,
      nextRunAt,
      status: "ACTIVE",
      autoGenerate: true,
      categoryId,
      projectId,
      paymentMethod,
      notes,
    },
  });

  revalidatePath("/recurring");
  redirect(`/recurring?workspaceId=${resolvedWorkspaceId}`);
}

export async function toggleRecurringStatusAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const workspaceId = formData.get("workspaceId") as string | null;
  const id = formData.get("id") as string | null;
  if (!workspaceId || !id) return;

  const resolvedWorkspaceId = await resolveWorkspaceIdForUser(session.user.id, workspaceId);
  if (!resolvedWorkspaceId) redirect("/onboarding");

  const existing = await prisma.recurringExpense.findUnique({
    where: { id },
    select: { id: true, workspaceId: true, status: true },
  });

  if (!existing || existing.workspaceId !== resolvedWorkspaceId) {
    redirect(`/recurring?workspaceId=${resolvedWorkspaceId}`);
  }

  const newStatus = existing.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
  await prisma.recurringExpense.update({ where: { id }, data: { status: newStatus } });

  revalidatePath("/recurring");
  redirect(`/recurring?workspaceId=${resolvedWorkspaceId}`);
}

export async function deleteRecurringAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const workspaceId = formData.get("workspaceId") as string | null;
  const id = formData.get("id") as string | null;
  if (!workspaceId || !id) return;

  const resolvedWorkspaceId = await resolveWorkspaceIdForUser(session.user.id, workspaceId);
  if (!resolvedWorkspaceId) redirect("/onboarding");

  const existing = await prisma.recurringExpense.findUnique({
    where: { id },
    select: { id: true, workspaceId: true },
  });

  if (!existing || existing.workspaceId !== resolvedWorkspaceId) {
    redirect(`/recurring?workspaceId=${resolvedWorkspaceId}`);
  }

  await prisma.recurringExpense.delete({ where: { id } });

  revalidatePath("/recurring");
  redirect(`/recurring?workspaceId=${resolvedWorkspaceId}`);
}
