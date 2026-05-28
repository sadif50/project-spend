import { redirect } from "next/navigation";

import { ChartCard } from "@/components/dashboard/chart-card";
import { SpendingTrendChart } from "@/components/dashboard/spending-trend-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { getDashboardOverview } from "@/modules/dashboard/server/get-dashboard-overview";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

type DashboardPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const resolvedSearchParams = await searchParams;
  const preferredWorkspaceId =
    typeof resolvedSearchParams.workspaceId === "string" ? resolvedSearchParams.workspaceId : session.user.defaultWorkspaceId;

  const workspaceId = await resolveWorkspaceIdForUser(session.user.id, preferredWorkspaceId);
  if (!workspaceId) {
    redirect("/onboarding");
  }

  const dashboard = await getDashboardOverview(workspaceId);

  const stats = [
    { label: "Total Income", value: formatMoney(dashboard.summary.totalIncome), tone: "text-sky-600" },
    { label: "Total Expense", value: formatMoney(dashboard.summary.totalExpense), tone: "text-rose-600" },
    { label: "Savings", value: formatMoney(dashboard.summary.savings), tone: "text-emerald-600" },
    {
      label: "Budget Used",
      value: `${Math.round(dashboard.summary.budgetUsedPercent)}%`,
      tone: "text-amber-600",
    },
  ];

  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[rgb(var(--primary))]">Workspace Overview</p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Finance Operating System</h1>
        <p className="text-sm text-muted">
          Track personal and project finances in one place, with clear budgets, trends, and actionable insights.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label={stats[0]!.label} value={stats[0]!.value} tone="primary" subtitle="Current period" />
        <StatCard label={stats[1]!.label} value={stats[1]!.value} tone="danger" subtitle="Current period" />
        <StatCard label={stats[2]!.label} value={stats[2]!.value} tone="success" subtitle="Income - Expenses" />
        <StatCard label={stats[3]!.label} value={stats[3]!.value} tone="warning" subtitle="Against active budgets" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <ChartCard className="lg:col-span-2" title="Monthly Trend" description="Income vs expense by month">
          <SpendingTrendChart data={dashboard.trend} />
        </ChartCard>

        <ChartCard title="Budget Alerts" description="Budgets nearing their limits">
          <div className="mt-4 space-y-3">
            {dashboard.budgetAlerts.length ? (
              dashboard.budgetAlerts.map((alert) => (
                <AlertItem key={alert.label} label={alert.label} spent={alert.spentPercent} />
              ))
            ) : (
              <p className="text-sm text-muted">No active budgets yet.</p>
            )}
          </div>
        </ChartCard>
      </section>

      <section>
        <ChartCard title="Recent Transactions" description="Latest expense activity for this workspace">
          <div className="mt-4 space-y-3">
            {dashboard.recentTransactions.length ? (
              dashboard.recentTransactions.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium text-foreground">{item.title}</p>
                    <p className="text-muted">{new Date(item.date).toLocaleDateString()}</p>
                  </div>
                  <p className="font-semibold text-foreground">{formatMoney(item.amount, item.currency)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted">No transactions found.</p>
            )}
          </div>
        </ChartCard>
      </section>
    </main>
  );
}

function formatMoney(amount: number, currency = "USD") {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function AlertItem({ label, spent }: { label: string; spent: number }) {
  const widths = [
    "w-0",
    "w-[5%]",
    "w-[10%]",
    "w-[15%]",
    "w-[20%]",
    "w-[25%]",
    "w-[30%]",
    "w-[35%]",
    "w-[40%]",
    "w-[45%]",
    "w-[50%]",
    "w-[55%]",
    "w-[60%]",
    "w-[65%]",
    "w-[70%]",
    "w-[75%]",
    "w-[80%]",
    "w-[85%]",
    "w-[90%]",
    "w-[95%]",
    "w-full",
  ];
  const widthClass = widths[Math.min(Math.max(Math.round(spent / 5), 0), 20)] ?? "w-full";

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-medium text-foreground">{spent}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[rgb(var(--surface-2))]">
        <div className={`${spent > 90 ? "bg-rose-500" : "bg-sky-500"} ${widthClass} h-full`} />
      </div>
    </div>
  );
}
