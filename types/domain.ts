export type ExpenseKind = "EXPENSE" | "INCOME" | "TRANSFER";

export type WorkspaceSummary = {
  id: string;
  name: string;
  slug: string;
  currency: string;
  timezone: string;
};

export type DashboardSnapshot = {
  totalExpenses: number;
  totalIncome: number;
  savings: number;
  budgetUsedPercent: number;
  periodLabel: string;
};
