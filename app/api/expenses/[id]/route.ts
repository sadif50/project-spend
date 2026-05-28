import { ZodError } from "zod";

import { deleteExpense, getExpenseForUser, updateExpense } from "@/modules/expenses/server/crud";
import { serializeExpense } from "@/modules/expenses/server/serialize";
import { updateExpenseSchema } from "@/modules/expenses/schemas/expense.schema";
import { auth } from "@/server/auth";
import { invalidateExpenseMutationFromRoute } from "@/server/cache/invalidate";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const input = updateExpenseSchema.parse(body);

    const updated = await updateExpense({
      userId: session.user.id,
      expenseId: id,
      input,
    });

    invalidateExpenseMutationFromRoute({
      workspaceId: updated.workspaceId,
      expenseId: updated.id,
      categoryId: updated.categoryId,
      projectId: updated.projectId,
      date: updated.date,
    });

    return Response.json({
      item: serializeExpense(updated),
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json({ error: "Invalid expense payload" }, { status: 400 });
    }

    if (error instanceof Error && error.message === "Expense not found") {
      return Response.json({ error: "Expense not found" }, { status: 404 });
    }

    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    return Response.json({ error: "Unable to update expense" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;

    const existing = await getExpenseForUser({
      userId: session.user.id,
      expenseId: id,
    });

    await deleteExpense({
      userId: session.user.id,
      expenseId: id,
    });

    invalidateExpenseMutationFromRoute({
      workspaceId: existing.workspaceId,
      expenseId: existing.id,
      categoryId: existing.categoryId,
      projectId: existing.projectId,
      date: existing.date,
    });

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Error && error.message === "Expense not found") {
      return Response.json({ error: "Expense not found" }, { status: 404 });
    }

    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    return Response.json({ error: "Unable to delete expense" }, { status: 500 });
  }
}
