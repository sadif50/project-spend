export const cacheTags = {
  workspace: (workspaceId: string) => `ws:${workspaceId}`,
  expenses: (workspaceId: string) => `ws:${workspaceId}:expenses`,
  expense: (workspaceId: string, expenseId: string) => `ws:${workspaceId}:expense:${expenseId}`,
  projects: (workspaceId: string) => `ws:${workspaceId}:projects`,
  project: (workspaceId: string, projectId: string) => `ws:${workspaceId}:project:${projectId}`,
  categories: (workspaceId: string) => `ws:${workspaceId}:categories`,
  category: (workspaceId: string, categoryId: string) => `ws:${workspaceId}:category:${categoryId}`,
  budgets: (workspaceId: string) => `ws:${workspaceId}:budgets`,
  dashboard: (workspaceId: string) => `ws:${workspaceId}:dashboard`,
  analyticsMonth: (workspaceId: string, yearMonth: string) => `ws:${workspaceId}:analytics:month:${yearMonth}`,
  reports: (workspaceId: string) => `ws:${workspaceId}:reports`,
};

export function toYearMonth(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}
