import type { Expense } from "@prisma/client";

type ExpenseWithRelations = Expense & {
  category?: { id: string; name: string } | null;
  project?: { id: string; name: string } | null;
};

export function serializeExpense(expense: ExpenseWithRelations) {
  return {
    id: expense.id,
    workspaceId: expense.workspaceId,
    title: expense.title,
    amount: Number(expense.amount),
    currency: expense.currency,
    type: expense.type,
    categoryId: expense.categoryId,
    categoryName: expense.category?.name ?? null,
    projectId: expense.projectId,
    projectName: expense.project?.name ?? null,
    paymentMethod: expense.paymentMethod,
    date: expense.date.toISOString(),
    notes: expense.notes,
    tagsText: expense.tagsText,
    isRecurring: expense.isRecurring,
    createdAt: expense.createdAt.toISOString(),
    updatedAt: expense.updatedAt.toISOString(),
  };
}
