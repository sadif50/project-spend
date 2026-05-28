import { endOfMonth, format, startOfMonth, subMonths } from "date-fns";
import { unstable_cache } from "next/cache";
import type { ExpenseType } from "@prisma/client";

import { prisma } from "@/database/prisma";
import { cacheTags, toYearMonth } from "@/server/cache/tags";

type DashboardSummary = {
  totalIncome: number;
  totalExpense: number;
  savings: number;
  budgetUsedPercent: number;
};

type DashboardTrendPoint = {
  month: string;
  income: number;
  expense: number;
};

type BudgetAlert = {
  label: string;
  spentPercent: number;
};

type RecentExpenseItem = {
  id: string;
  title: string;
  amount: number;
  currency: string;
  date: string;
};

export type DashboardOverview = {
  summary: DashboardSummary;
  trend: DashboardTrendPoint[];
  budgetAlerts: BudgetAlert[];
  recentTransactions: RecentExpenseItem[];
};

export async function getDashboardOverview(workspaceId: string): Promise<DashboardOverview> {
  const now = new Date();

  const [summary, trend, budgetAlerts, recentTransactions] = await Promise.all([
    getSummary(workspaceId, now),
    getTrend(workspaceId, now),
    getBudgetAlerts(workspaceId, now),
    getRecentTransactions(workspaceId),
  ]);

  return {
    summary,
    trend,
    budgetAlerts,
    recentTransactions,
  };
}

async function getSummary(workspaceId: string, now: Date): Promise<DashboardSummary> {
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const getCached = unstable_cache(
    async () => {
      const grouped = await prisma.expense.groupBy({
        by: ["type"],
        where: {
          workspaceId,
          date: {
            gte: monthStart,
            lte: monthEnd,
          },
        },
        _sum: {
          amount: true,
        },
      });

      const budgets = await prisma.budget.findMany({
        where: {
          workspaceId,
          startsAt: {
            lte: monthEnd,
          },
          OR: [{ endsAt: null }, { endsAt: { gte: monthStart } }],
        },
        select: {
          amount: true,
        },
      });

      const totalIncome = sumByType(grouped, "INCOME");
      const totalExpense = sumByType(grouped, "EXPENSE");
      const savings = totalIncome - totalExpense;
      const monthlyBudgetTotal = budgets.reduce((accumulator, budget) => accumulator + Number(budget.amount), 0);
      const budgetUsedPercent = monthlyBudgetTotal > 0 ? Math.min((totalExpense / monthlyBudgetTotal) * 100, 999) : 0;

      return {
        totalIncome,
        totalExpense,
        savings,
        budgetUsedPercent,
      };
    },
    ["dashboard-summary", workspaceId, monthStart.toISOString().slice(0, 10)],
    {
      tags: [cacheTags.dashboard(workspaceId), cacheTags.expenses(workspaceId), cacheTags.budgets(workspaceId)],
      revalidate: 300,
    },
  );

  return getCached();
}

async function getTrend(workspaceId: string, now: Date): Promise<DashboardTrendPoint[]> {
  const oldestMonthStart = startOfMonth(subMonths(now, 5));
  const thisMonthEnd = endOfMonth(now);

  const getCached = unstable_cache(
    async () => {
      const expenses = await prisma.expense.findMany({
        where: {
          workspaceId,
          date: {
            gte: oldestMonthStart,
            lte: thisMonthEnd,
          },
          type: {
            in: ["EXPENSE", "INCOME"],
          },
        },
        select: {
          date: true,
          type: true,
          amount: true,
        },
      });

      const buckets = new Map<string, { income: number; expense: number }>();

      for (let index = 5; index >= 0; index -= 1) {
        const month = subMonths(now, index);
        const key = toYearMonth(month);
        buckets.set(key, { income: 0, expense: 0 });
      }

      for (const item of expenses) {
        const key = toYearMonth(item.date);
        const bucket = buckets.get(key);
        if (!bucket) {
          continue;
        }

        if (item.type === "INCOME") {
          bucket.income += Number(item.amount);
        }

        if (item.type === "EXPENSE") {
          bucket.expense += Number(item.amount);
        }
      }

      return Array.from(buckets.entries()).map(([yearMonth, totals]) => {
        const [year, month] = yearMonth.split("-").map(Number);
        const monthDate = new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, 1));

        return {
          month: format(monthDate, "MMM"),
          income: round2(totals.income),
          expense: round2(totals.expense),
        };
      });
    },
    ["dashboard-trend", workspaceId, oldestMonthStart.toISOString().slice(0, 10)],
    {
      tags: [cacheTags.dashboard(workspaceId), cacheTags.expenses(workspaceId)],
      revalidate: 600,
    },
  );

  return getCached();
}

async function getBudgetAlerts(workspaceId: string, now: Date): Promise<BudgetAlert[]> {
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const getCached = unstable_cache(
    async () => {
      const budgets = await prisma.budget.findMany({
        where: {
          workspaceId,
          startsAt: {
            lte: monthEnd,
          },
          OR: [{ endsAt: null }, { endsAt: { gte: monthStart } }],
        },
        select: {
          id: true,
          name: true,
          amount: true,
          categoryId: true,
          projectId: true,
        },
        take: 8,
      });

      const alerts = await Promise.all(
        budgets.map(async (budget) => {
          const spentAggregate = await prisma.expense.aggregate({
            where: {
              workspaceId,
              type: "EXPENSE",
              date: {
                gte: monthStart,
                lte: monthEnd,
              },
              categoryId: budget.categoryId ?? undefined,
              projectId: budget.projectId ?? undefined,
            },
            _sum: {
              amount: true,
            },
          });

          const spent = Number(spentAggregate._sum.amount ?? 0);
          const limit = Number(budget.amount);
          const spentPercent = limit > 0 ? Math.round((spent / limit) * 100) : 0;

          return {
            label: budget.name,
            spentPercent: Math.max(0, Math.min(999, spentPercent)),
          };
        }),
      );

      return alerts.sort((first, second) => second.spentPercent - first.spentPercent).slice(0, 3);
    },
    ["dashboard-alerts", workspaceId, monthStart.toISOString().slice(0, 10)],
    {
      tags: [cacheTags.dashboard(workspaceId), cacheTags.budgets(workspaceId), cacheTags.expenses(workspaceId)],
      revalidate: 300,
    },
  );

  return getCached();
}

async function getRecentTransactions(workspaceId: string): Promise<RecentExpenseItem[]> {
  const getCached = unstable_cache(
    async () => {
      const rows = await prisma.expense.findMany({
        where: {
          workspaceId,
          type: "EXPENSE",
        },
        select: {
          id: true,
          title: true,
          amount: true,
          currency: true,
          date: true,
        },
        orderBy: {
          date: "desc",
        },
        take: 5,
      });

      return rows.map((row) => ({
        id: row.id,
        title: row.title,
        amount: Number(row.amount),
        currency: row.currency,
        date: row.date.toISOString(),
      }));
    },
    ["dashboard-recent-transactions", workspaceId],
    {
      tags: [cacheTags.dashboard(workspaceId), cacheTags.expenses(workspaceId)],
      revalidate: 120,
    },
  );

  return getCached();
}

function sumByType(
  grouped: Array<{
    type: ExpenseType;
    _sum: { amount: unknown };
  }>,
  type: ExpenseType,
) {
  const row = grouped.find((item) => item.type === type);
  if (!row?._sum?.amount) {
    return 0;
  }

  return Number(row._sum.amount);
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}
