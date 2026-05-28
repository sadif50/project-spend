import { redirect } from "next/navigation";

import { Card } from "@/components/ui/card";
import { prisma } from "@/database/prisma";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

type SettingsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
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

  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    select: {
      name: true,
      currency: true,
      timezone: true,
      kind: true,
      _count: {
        select: {
          members: true,
          projects: true,
        },
      },
    },
  });

  if (!workspace) {
    redirect("/onboarding");
  }

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[rgb(var(--primary))]">Administration</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted">Manage workspace defaults, membership context, and billing-relevant preferences.</p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-foreground">Workspace</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Name</dt>
              <dd className="font-medium text-foreground">{workspace.name}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Type</dt>
              <dd className="font-medium text-foreground">{workspace.kind}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Currency</dt>
              <dd className="font-medium text-foreground">{workspace.currency}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Timezone</dt>
              <dd className="font-medium text-foreground">{workspace.timezone}</dd>
            </div>
          </dl>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-foreground">Workspace Stats</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Members</dt>
              <dd className="font-medium text-foreground">{workspace._count.members}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Projects</dt>
              <dd className="font-medium text-foreground">{workspace._count.projects}</dd>
            </div>
          </dl>
        </Card>
      </section>
    </main>
  );
}
