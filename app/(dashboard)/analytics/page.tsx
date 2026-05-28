import { redirect } from "next/navigation";

import { ChartCard } from "@/components/dashboard/chart-card";
import { SpendingTrendChart } from "@/components/dashboard/spending-trend-chart";
import { EmptyState } from "@/components/feedback/empty-state";
import { Card } from "@/components/ui/card";
import { prisma } from "@/database/prisma";
import { getDashboardOverview } from "@/modules/dashboard/server/get-dashboard-overview";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

type AnalyticsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AnalyticsPage({ searchParams }: AnalyticsPageProps) {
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

  const [dashboard, categoryBreakdown] = await Promise.all([
    getDashboardOverview(workspaceId),
    prisma.expense.groupBy({
      by: ["categoryId"],
      where: {
        workspaceId,
        type: "EXPENSE",
      },
      _sum: {
        amount: true,
      },
      orderBy: {
        _sum: {
          amount: "desc",
        },
      },
      take: 6,
    }),
  ]);

  const categoryIds = categoryBreakdown.map((item) => item.categoryId).filter((id): id is string => Boolean(id));
  const categoryMap = categoryIds.length
    ? new Map(
        (
          await prisma.category.findMany({
            where: { id: { in: categoryIds } },
            select: { id: true, name: true },
          })
        ).map((category) => [category.id, category.name]),
      )
    : new Map<string, string>();

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[rgb(var(--primary))]">Financial Intelligence</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-foreground">Analytics</h1>
        <p className="mt-1 text-sm text-muted">Visualize trends by month, category, and overall budget efficiency.</p>
      </header>

      {dashboard.trend.length ? (
        <section className="grid gap-4 lg:grid-cols-3">
          <ChartCard className="lg:col-span-2" title="Monthly Spend Trend" description="Income and expense movement over time">
            <SpendingTrendChart data={dashboard.trend} />
          </ChartCard>

          <Card>
            <h2 className="text-lg font-semibold text-foreground">Category Breakdown</h2>
            <div className="mt-4 space-y-3">
              {categoryBreakdown.length ? (
                categoryBreakdown.map((row) => (
                  <div key={row.categoryId ?? "uncategorized"} className="flex items-center justify-between text-sm">
                    <span className="text-muted">{row.categoryId ? categoryMap.get(row.categoryId) ?? "Category" : "Uncategorized"}</span>
                    <span className="font-semibold text-foreground">
                      {Number(row._sum.amount ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted">No category analytics available yet.</p>
              )}
            </div>
          </Card>
        </section>
      ) : (
        <EmptyState title="Not enough data yet" description="Log more expenses to unlock trend and comparison analytics." />
      )}
    </main>
  );
}
