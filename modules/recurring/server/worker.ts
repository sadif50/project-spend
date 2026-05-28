import { prisma } from "@/database/prisma";
import { getNextOccurrence } from "@/modules/recurring/server/scheduler";

type RecurringWorkerOptions = {
  workspaceId?: string;
  limit?: number;
};

export type RecurringWorkerResult = {
  processed: number;
  generated: number;
  ended: number;
  failed: number;
  touchedWorkspaceIds: string[];
};

export async function runRecurringWorker(options: RecurringWorkerOptions = {}): Promise<RecurringWorkerResult> {
  const now = new Date();
  const limit = Math.min(Math.max(options.limit ?? 100, 1), 500);

  const recurringItems = await prisma.recurringExpense.findMany({
    where: {
      workspaceId: options.workspaceId,
      status: "ACTIVE",
      autoGenerate: true,
      nextRunAt: {
        lte: now,
      },
    },
    include: {
      workspace: {
        select: { ownerId: true },
      },
    },
    orderBy: {
      nextRunAt: "asc",
    },
    take: limit,
  });

  const result: RecurringWorkerResult = {
    processed: recurringItems.length,
    generated: 0,
    ended: 0,
    failed: 0,
    touchedWorkspaceIds: [],
  };

  for (const recurring of recurringItems) {
    try {
      const nextOccurrence = getNextOccurrence({
        frequency: recurring.frequency,
        interval: recurring.interval,
        anchor: recurring.nextRunAt,
      });

      const shouldEnd = recurring.endDate ? nextOccurrence > recurring.endDate : false;

      await prisma.$transaction(async (tx) => {
        await tx.expense.create({
          data: {
            workspaceId: recurring.workspaceId,
            createdById: recurring.workspace.ownerId,
            recurringExpenseId: recurring.id,
            title: recurring.title,
            amount: recurring.amount,
            currency: recurring.currency,
            type: recurring.type,
            categoryId: recurring.categoryId,
            projectId: recurring.projectId,
            paymentMethod: recurring.paymentMethod,
            date: recurring.nextRunAt,
            notes: recurring.notes,
            tagsText: [],
            isRecurring: true,
          },
        });

        await tx.recurringExpense.update({
          where: { id: recurring.id },
          data: shouldEnd
            ? {
                status: "ENDED",
                lastRunAt: now,
              }
            : {
                lastRunAt: now,
                nextRunAt: nextOccurrence,
              },
        });
      });

      result.generated += 1;
      if (!result.touchedWorkspaceIds.includes(recurring.workspaceId)) {
        result.touchedWorkspaceIds.push(recurring.workspaceId);
      }
      if (shouldEnd) {
        result.ended += 1;
      }
    } catch {
      result.failed += 1;
    }
  }

  return result;
}
