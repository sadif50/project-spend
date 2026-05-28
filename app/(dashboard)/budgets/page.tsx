import { redirect } from "next/navigation";

import { EmptyState } from "@/components/feedback/empty-state";
import { Card } from "@/components/ui/card";
import { prisma } from "@/database/prisma";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

type BudgetsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BudgetsPage({ searchParams }: BudgetsPageProps) {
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

  const budgets = await prisma.budget.findMany({
    where: { workspaceId },
    include: {
      category: { select: { name: true } },
      project: { select: { name: true } },
    },
    orderBy: { startsAt: "desc" },
    take: 30,
  });

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[rgb(var(--primary))]">Allocation Controls</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-foreground">Budgets</h1>
        <p className="mt-1 text-sm text-muted">Set guardrails by category or project and track usage against planned spend.</p>
      </header>

      {budgets.length ? (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-190 border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="py-3 pr-4 text-muted">Name</th>
                  <th className="py-3 pr-4 text-muted">Scope</th>
                  <th className="py-3 pr-4 text-muted">Period</th>
                  <th className="py-3 pr-4 text-muted">Amount</th>
                  <th className="py-3 pr-4 text-muted">Alert</th>
                </tr>
              </thead>
              <tbody>
                {budgets.map((budget) => (
                  <tr key={budget.id} className="border-b border-[rgb(var(--border))/0.6]">
                    <td className="py-3 pr-4 font-medium text-foreground">{budget.name}</td>
                    <td className="py-3 pr-4 text-foreground">{budget.project?.name ?? budget.category?.name ?? "Workspace"}</td>
                    <td className="py-3 pr-4 text-muted">{budget.period}</td>
                    <td className="py-3 pr-4 text-foreground">
                      {Number(budget.amount).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 pr-4 text-muted">{budget.alertPercent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState title="No budgets configured" description="Create budgets to get proactive alerts before overspending." />
      )}
    </main>
  );
}
