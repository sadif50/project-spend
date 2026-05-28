import { redirect } from "next/navigation";

import { ChartCard } from "@/components/dashboard/chart-card";
import { EmptyState } from "@/components/feedback/empty-state";
import { Card } from "@/components/ui/card";
import { prisma } from "@/database/prisma";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

type ReportsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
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

  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const [expenseCount, expenseSum] = await prisma.$transaction([
    prisma.expense.count({
      where: {
        workspaceId,
        type: "EXPENSE",
        date: { gte: monthStart, lte: now },
      },
    }),
    prisma.expense.aggregate({
      where: {
        workspaceId,
        type: "EXPENSE",
        date: { gte: monthStart, lte: now },
      },
      _sum: {
        amount: true,
      },
    }),
  ]);

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[rgb(var(--primary))]">Exports & Compliance</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-foreground">Reports</h1>
        <p className="mt-1 text-sm text-muted">Generate period-based exports for bookkeeping, audits, and client handoffs.</p>
      </header>

      {expenseCount ? (
        <section className="grid gap-4 md:grid-cols-2">
          <ChartCard title="Current Month" description="Snapshot for the current reporting period">
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted">Expenses logged</span>
                <span className="font-semibold text-foreground">{expenseCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Total spend</span>
                <span className="font-semibold text-foreground">
                  {Number(expenseSum._sum.amount ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </ChartCard>

          <Card>
            <h2 className="text-lg font-semibold text-foreground">Quick Exports</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`/api/reports/csv?workspaceId=${workspaceId}`}
                className="inline-flex h-10 items-center rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface-2))] px-4 text-sm font-medium text-foreground hover:bg-surface"
              >
                Export CSV
              </a>
              <a
                href={`/api/reports/pdf?workspaceId=${workspaceId}`}
                className="inline-flex h-10 items-center rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface-2))] px-4 text-sm font-medium text-foreground hover:bg-surface"
              >
                Export PDF
              </a>
            </div>
          </Card>
        </section>
      ) : (
        <EmptyState
          title="No data to report"
          description="Add expenses first, then export reports in CSV or PDF format."
        />
      )}
    </main>
  );
}
