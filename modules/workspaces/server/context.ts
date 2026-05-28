import { prisma } from "@/database/prisma";

export async function resolveWorkspaceIdForUser(userId: string, preferredWorkspaceId?: string | null) {
  if (preferredWorkspaceId) {
    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: preferredWorkspaceId,
          userId,
        },
      },
      select: { workspaceId: true },
    });

    if (membership) {
      return membership.workspaceId;
    }
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { defaultWorkspaceId: true },
  });

  if (user?.defaultWorkspaceId) {
    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: user.defaultWorkspaceId,
          userId,
        },
      },
      select: { workspaceId: true },
    });

    if (membership) {
      return membership.workspaceId;
    }
  }

  const fallbackMembership = await prisma.workspaceMember.findFirst({
    where: { userId },
    orderBy: { invitedAt: "asc" },
    select: { workspaceId: true },
  });

  return fallbackMembership?.workspaceId ?? null;
}

export async function assertWorkspaceAccess(userId: string, workspaceId: string) {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
    select: { id: true },
  });

  return Boolean(membership);
}

export async function requireWorkspaceAccess(userId: string, workspaceId: string) {
  const hasAccess = await assertWorkspaceAccess(userId, workspaceId);
  if (!hasAccess) {
    throw new Error("Forbidden");
  }
}
