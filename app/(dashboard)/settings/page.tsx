import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { prisma } from "@/database/prisma";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { updateWorkspaceAction } from "@/modules/workspaces/server/settings-actions";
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

      <Card>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Edit Workspace</h2>
        <form action={updateWorkspaceAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <div className="space-y-1">
            <label className="text-xs text-muted" htmlFor="ws-name">
              Name
            </label>
            <Input id="ws-name" name="name" defaultValue={workspace.name} minLength={2} maxLength={120} required />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted" htmlFor="ws-currency">
              Currency
            </label>
            <Input
              id="ws-currency"
              name="currency"
              defaultValue={workspace.currency}
              maxLength={3}
              placeholder="USD"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted" htmlFor="ws-timezone">
              Timezone
            </label>
            <Input
              id="ws-timezone"
              name="timezone"
              defaultValue={workspace.timezone}
              placeholder="UTC"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </Card>
    </main>
  );
}
