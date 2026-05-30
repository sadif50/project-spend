import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { prisma } from "@/database/prisma";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

type DashboardGroupLayoutProps = {
  children: ReactNode;
};

export default async function DashboardGroupLayout({ children }: DashboardGroupLayoutProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const memberships = await prisma.workspaceMember.findMany({
    where: {
      userId: session.user.id,
    },
    select: {
      role: true,
      workspace: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      invitedAt: "asc",
    },
  });

  const workspaces = memberships.map((membership) => ({
    id: membership.workspace.id,
    name: membership.workspace.name,
    role: membership.role,
  }));

  if (!workspaces.length) {
    return <>{children}</>;
  }

  const fallbackWorkspaceId =
    (await resolveWorkspaceIdForUser(session.user.id, session.user.defaultWorkspaceId)) ?? workspaces[0]!.id;

  return <AppShell workspaces={workspaces} fallbackWorkspaceId={fallbackWorkspaceId}>{children}</AppShell>;
}
