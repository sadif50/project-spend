import { prisma } from "@/database/prisma";

export async function canAccessWorkspace(userId: string, workspaceId: string) {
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
