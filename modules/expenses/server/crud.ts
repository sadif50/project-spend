import { prisma } from "@/database/prisma";
import {
  createExpenseSchema,
  updateExpenseSchema,
  type CreateExpenseInput,
  type UpdateExpenseInput,
} from "@/modules/expenses/schemas/expense.schema";
import { requireWorkspaceAccess } from "@/modules/workspaces/server/context";

type CreateExpenseArgs = {
  userId: string;
  input: CreateExpenseInput;
};

type UpdateExpenseArgs = {
  userId: string;
  expenseId: string;
  input: UpdateExpenseInput;
};

type DeleteExpenseArgs = {
  userId: string;
  expenseId: string;
};

type GetExpenseForUserArgs = {
  userId: string;
  expenseId: string;
};

export async function getExpenseForUser(args: GetExpenseForUserArgs) {
  const expense = await prisma.expense.findUnique({
    where: { id: args.expenseId },
    select: {
      id: true,
      workspaceId: true,
      categoryId: true,
      projectId: true,
      date: true,
    },
  });

  if (!expense) {
    throw new Error("Expense not found");
  }

  await requireWorkspaceAccess(args.userId, expense.workspaceId);

  return expense;
}

export async function createExpense(args: CreateExpenseArgs) {
  const input = createExpenseSchema.parse(args.input);
  await requireWorkspaceAccess(args.userId, input.workspaceId);

  return prisma.expense.create({
    data: {
      workspaceId: input.workspaceId,
      createdById: args.userId,
      title: input.title,
      amount: input.amount,
      currency: input.currency,
      type: input.type,
      categoryId: input.categoryId,
      projectId: input.projectId,
      paymentMethod: input.paymentMethod,
      date: input.date,
      notes: input.notes,
      tagsText: input.tagsText,
      isRecurring: input.isRecurring,
    },
    include: {
      category: true,
      project: true,
      attachments: true,
    },
  });
}

export async function updateExpense(args: UpdateExpenseArgs) {
  const input = updateExpenseSchema.parse(args.input);

  const existingExpense = await prisma.expense.findUnique({
    where: { id: args.expenseId },
    select: { workspaceId: true },
  });

  if (!existingExpense) {
    throw new Error("Expense not found");
  }

  await requireWorkspaceAccess(args.userId, existingExpense.workspaceId);

  return prisma.expense.update({
    where: { id: args.expenseId },
    data: {
      title: input.title,
      amount: input.amount,
      currency: input.currency,
      type: input.type,
      categoryId: input.categoryId,
      projectId: input.projectId,
      paymentMethod: input.paymentMethod,
      date: input.date,
      notes: input.notes,
      tagsText: input.tagsText,
      isRecurring: input.isRecurring,
    },
    include: {
      category: true,
      project: true,
      attachments: true,
    },
  });
}

export async function deleteExpense(args: DeleteExpenseArgs) {
  const existingExpense = await prisma.expense.findUnique({
    where: { id: args.expenseId },
    select: { workspaceId: true },
  });

  if (!existingExpense) {
    throw new Error("Expense not found");
  }

  await requireWorkspaceAccess(args.userId, existingExpense.workspaceId);

  await prisma.expense.delete({
    where: { id: args.expenseId },
  });
}
