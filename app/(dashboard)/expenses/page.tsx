import { redirect } from "next/navigation";

import { prisma } from "@/database/prisma";
import { ExpensesScreen } from "@/modules/expenses/components/expenses-screen";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

type ExpensesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ExpensesPage({ searchParams }: ExpensesPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const resolvedSearchParams = await searchParams;
  const preferredWorkspaceId =
    typeof resolvedSearchParams.workspaceId === "string" ? resolvedSearchParams.workspaceId : undefined;

  const workspaceId = await resolveWorkspaceIdForUser(session.user.id, preferredWorkspaceId);

  if (!workspaceId) {
    redirect("/onboarding");
  }

  const [categories, projects] = await prisma.$transaction([
    prisma.category.findMany({
      where: { workspaceId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.project.findMany({
      where: { workspaceId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return <ExpensesScreen workspaceId={workspaceId} categories={categories} projects={projects} />;
}
