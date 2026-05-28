import type { Prisma } from "@prisma/client";

import { prisma } from "@/database/prisma";
import { expenseFiltersSchema, type ExpenseFiltersInput } from "@/modules/expenses/schemas/expense.schema";

export async function listExpenses(input: ExpenseFiltersInput) {
  const filters = expenseFiltersSchema.parse(input);

  const where: Prisma.ExpenseWhereInput = {
    workspaceId: filters.workspaceId,
    type: filters.type,
    categoryId: filters.categoryId,
    projectId: filters.projectId,
    paymentMethod: filters.paymentMethod,
    amount: {
      gte: filters.minAmount,
      lte: filters.maxAmount,
    },
    date: {
      gte: filters.dateFrom,
      lte: filters.dateTo,
    },
    OR: filters.search
      ? [
          { title: { contains: filters.search, mode: "insensitive" } },
          { notes: { contains: filters.search, mode: "insensitive" } },
        ]
      : undefined,
    tagsText: filters.tags?.length ? { hasSome: filters.tags } : undefined,
  };

  const orderBy: Prisma.ExpenseOrderByWithRelationInput = {
    [filters.sortBy]: filters.sortDir,
  };

  const [items, total] = await prisma.$transaction([
    prisma.expense.findMany({
      where,
      orderBy,
      include: {
        category: true,
        project: true,
        attachments: true,
      },
      take: filters.pageSize,
      skip: (filters.page - 1) * filters.pageSize,
    }),
    prisma.expense.count({ where }),
  ]);

  return {
    items,
    total,
    page: filters.page,
    pageSize: filters.pageSize,
    totalPages: Math.ceil(total / filters.pageSize),
  };
}
