"use server";

import { redirect } from "next/navigation";

import { prisma } from "@/database/prisma";
import { slugify } from "@/lib/slugify";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";
import { invalidateCategoryMutationFromAction } from "@/server/cache/invalidate";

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

async function buildUniqueCategorySlug(workspaceId: string, baseName: string) {
  const baseSlug = slugify(baseName) || "category";

  const existing = await prisma.category.findMany({
    where: {
      workspaceId,
      slug: {
        startsWith: baseSlug,
      },
    },
    select: {
      slug: true,
    },
  });

  if (!existing.some((item) => item.slug === baseSlug)) {
    return baseSlug;
  }

  let suffix = 2;
  while (existing.some((item) => item.slug === `${baseSlug}-${suffix}`)) {
    suffix += 1;
  }

  return `${baseSlug}-${suffix}`;
}

export async function createCategoryAction(formData: FormData) {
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

  if (name.length < 2 || name.length > 80) {
    redirect(`/categories?workspaceId=${resolvedWorkspaceId}`);
  }

  const colorValue = formData.get("color");
  const color = typeof colorValue === "string" && colorValue.trim().length ? colorValue.trim() : null;

  const monthlyLimit = toOptionalNumber(formData.get("monthlyLimit"));

  const slug = await buildUniqueCategorySlug(resolvedWorkspaceId, name);

  const category = await prisma.category.create({
    data: {
      workspaceId: resolvedWorkspaceId,
      name,
      slug,
      color,
      monthlyLimit,
    },
    select: {
      id: true,
    },
  });

  invalidateCategoryMutationFromAction({
    workspaceId: resolvedWorkspaceId,
    categoryId: category.id,
  });

  redirect(`/categories?workspaceId=${resolvedWorkspaceId}`);
}

export async function updateCategoryAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const workspaceId = formData.get("workspaceId") as string | null;
  const id = formData.get("id") as string | null;
  if (!workspaceId || !id) return;

  const resolvedWorkspaceId = await resolveWorkspaceIdForUser(session.user.id, workspaceId);
  if (!resolvedWorkspaceId) redirect("/onboarding");

  const existing = await prisma.category.findUnique({
    where: { id },
    select: { id: true, workspaceId: true },
  });
  if (!existing || existing.workspaceId !== resolvedWorkspaceId) {
    redirect(`/categories?workspaceId=${resolvedWorkspaceId}`);
  }

  const nameValue = formData.get("name");
  const name = typeof nameValue === "string" ? nameValue.trim() : "";
  if (name.length < 2 || name.length > 80) redirect(`/categories?workspaceId=${resolvedWorkspaceId}`);

  const colorValue = formData.get("color");
  const color = typeof colorValue === "string" && colorValue.trim().length ? colorValue.trim() : null;
  const monthlyLimit = toOptionalNumber(formData.get("monthlyLimit"));

  await prisma.category.update({
    where: { id },
    data: { name, color, monthlyLimit: monthlyLimit ?? null },
  });

  invalidateCategoryMutationFromAction({ workspaceId: resolvedWorkspaceId, categoryId: id });
  redirect(`/categories?workspaceId=${resolvedWorkspaceId}`);
}

export async function archiveCategoryAction(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const workspaceId = formData.get("workspaceId") as string | null;
  const id = formData.get("id") as string | null;
  if (!workspaceId || !id) return;

  const resolvedWorkspaceId = await resolveWorkspaceIdForUser(session.user.id, workspaceId);
  if (!resolvedWorkspaceId) redirect("/onboarding");

  const existing = await prisma.category.findUnique({
    where: { id },
    select: { id: true, workspaceId: true },
  });
  if (!existing || existing.workspaceId !== resolvedWorkspaceId) {
    redirect(`/categories?workspaceId=${resolvedWorkspaceId}`);
  }

  await prisma.category.update({ where: { id }, data: { archivedAt: new Date() } });

  invalidateCategoryMutationFromAction({ workspaceId: resolvedWorkspaceId, categoryId: id });
  redirect(`/categories?workspaceId=${resolvedWorkspaceId}`);
}
