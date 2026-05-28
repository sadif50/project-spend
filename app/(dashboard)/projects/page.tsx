import Link from "next/link";
import { redirect } from "next/navigation";

import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { prisma } from "@/database/prisma";
import { createProjectAction } from "@/modules/projects/server/actions";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

type ProjectsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const resolvedSearchParams = await searchParams;
  const preferredWorkspaceId =
    typeof resolvedSearchParams.workspaceId === "string" ? resolvedSearchParams.workspaceId : session.user.defaultWorkspaceId;

  const workspaceId = await resolveWorkspaceIdForUser(session.user.id, preferredWorkspaceId);
  if (!workspaceId) {
    redirect("/onboarding");
  }

  const projects = await prisma.project.findMany({
    where: { workspaceId },
    select: {
      id: true,
      name: true,
      status: true,
      budget: true,
      _count: {
        select: { expenses: true },
      },
      updatedAt: true,
    },
    orderBy: { updatedAt: "desc" },
    take: 24,
  });

  return (
    <main className="space-y-6">
      <header className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[rgb(var(--primary))]">Workspace Projects</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-foreground">Projects</h1>
          <p className="mt-1 text-sm text-muted">Track client/project spend and monitor allocation against budget targets.</p>
        </div>

        <Card>
          <form action={createProjectAction} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto]">
            <input type="hidden" name="workspaceId" value={workspaceId} />
            <Input name="name" placeholder="Add project name" minLength={2} maxLength={120} required />
            <Input name="budget" type="number" min={0} step="0.01" placeholder="Budget (optional)" />
            <Button type="submit" className="sm:w-auto">
              Add Project
            </Button>
          </form>
        </Card>
      </header>

      {projects.length ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-foreground">{project.name}</h2>
                <span className="rounded-full bg-[rgb(var(--surface-2))] px-2 py-1 text-xs font-medium text-muted">
                  {project.status}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted">Budget</p>
                  <p className="font-semibold text-foreground">
                    {project.budget ? Number(project.budget).toLocaleString(undefined, { maximumFractionDigits: 2 }) : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-muted">Expenses</p>
                  <p className="font-semibold text-foreground">{project._count.expenses}</p>
                </div>
              </div>
              <p className="mt-4 text-xs text-muted">Updated {project.updatedAt.toLocaleDateString()}</p>
            </Card>
          ))}
        </section>
      ) : (
        <EmptyState
          title="No projects yet"
          description="Create your first project to track client or initiative-level spending."
          action={
            <Link
              href={workspaceId ? `/expenses?workspaceId=${workspaceId}` : "/expenses"}
              className="inline-flex h-10 items-center rounded-xl bg-[rgb(var(--primary))] px-4 text-sm font-semibold text-[rgb(var(--primary-foreground))]"
            >
              Add first expense
            </Link>
          }
        />
      )}
    </main>
  );
}
