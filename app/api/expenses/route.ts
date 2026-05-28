import { ZodError } from "zod";

import { createExpense, listExpenses } from "@/modules/expenses/server";
import { createExpenseSchema, expenseFiltersSchema } from "@/modules/expenses/schemas/expense.schema";
import { serializeExpense } from "@/modules/expenses/server/serialize";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";
import { invalidateExpenseMutationFromRoute } from "@/server/cache/invalidate";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const preferredWorkspaceId = searchParams.get("workspaceId");
  const workspaceId = await resolveWorkspaceIdForUser(session.user.id, preferredWorkspaceId);

  if (!workspaceId) {
    return Response.json({ error: "No workspace found" }, { status: 404 });
  }

  try {
    const filters = expenseFiltersSchema.parse({
      workspaceId,
      search: searchParams.get("search") ?? undefined,
      type: searchParams.get("type") ?? undefined,
      categoryId: searchParams.get("categoryId") ?? undefined,
      projectId: searchParams.get("projectId") ?? undefined,
      minAmount: searchParams.get("minAmount") ?? undefined,
      maxAmount: searchParams.get("maxAmount") ?? undefined,
      dateFrom: searchParams.get("dateFrom") ?? undefined,
      dateTo: searchParams.get("dateTo") ?? undefined,
      paymentMethod: searchParams.get("paymentMethod") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      pageSize: searchParams.get("pageSize") ?? undefined,
      sortBy: searchParams.get("sortBy") ?? undefined,
      sortDir: searchParams.get("sortDir") ?? undefined,
    });

    const result = await listExpenses(filters);

    return Response.json({
      ...result,
      items: result.items.map(serializeExpense),
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json({ error: "Invalid query parameters" }, { status: 400 });
    }

    return Response.json({ error: "Unable to list expenses" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const input = createExpenseSchema.parse(body);

    const created = await createExpense({
      userId: session.user.id,
      input,
    });

    invalidateExpenseMutationFromRoute({
      workspaceId: created.workspaceId,
      expenseId: created.id,
      categoryId: created.categoryId,
      projectId: created.projectId,
      date: created.date,
    });

    return Response.json(
      {
        item: serializeExpense(created),
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json({ error: "Invalid expense payload" }, { status: 400 });
    }

    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    return Response.json({ error: "Unable to create expense" }, { status: 500 });
  }
}
