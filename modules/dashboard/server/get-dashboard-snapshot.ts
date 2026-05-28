import { prisma } from "@/database/prisma";

export async function getDashboardSnapshot(workspaceId: string, from: Date, to: Date) {
  const [expenseAgg, incomeAgg, monthlyTrend] = await prisma.$transaction([
    prisma.expense.aggregate({
      where: { workspaceId, type: "EXPENSE", date: { gte: from, lte: to } },
      _sum: { amount: true },
    }),
    prisma.expense.aggregate({
      where: { workspaceId, type: "INCOME", date: { gte: from, lte: to } },
      _sum: { amount: true },
    }),
    prisma.expense.groupBy({
      by: ["date", "type"],
      where: { workspaceId, date: { gte: from, lte: to } },
      _sum: { amount: true },
      orderBy: { date: "asc" },
    }),
  ]);

  const totalExpenses = Number(expenseAgg._sum.amount ?? 0);
  const totalIncome = Number(incomeAgg._sum.amount ?? 0);

  return {
    totalExpenses,
    totalIncome,
    savings: totalIncome - totalExpenses,
    monthlyTrend,
  };
}
