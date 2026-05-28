import { ZodError, z } from "zod";

import { runRecurringWorker } from "@/modules/recurring/server/worker";
import { auth } from "@/server/auth";
import { invalidateExpenseMutationFromRoute } from "@/server/cache/invalidate";
import { env } from "@/server/env";

const workerBodySchema = z.object({
  workspaceId: z.string().cuid().optional(),
  limit: z.coerce.number().int().min(1).max(500).optional(),
});

export async function POST(request: Request) {
  if (env.CRON_SECRET) {
    const secret = request.headers.get("x-cron-secret");
    if (secret !== env.CRON_SECRET) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
  } else {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  let body: z.infer<typeof workerBodySchema>;

  try {
    body = workerBodySchema.parse(await parseBody(request));
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json({ error: "Invalid worker payload" }, { status: 400 });
    }

    return Response.json({ error: "Unable to run recurring worker" }, { status: 500 });
  }

  const result = await runRecurringWorker({
    workspaceId: body.workspaceId,
    limit: body.limit,
  });

  for (const workspaceId of result.touchedWorkspaceIds) {
    invalidateExpenseMutationFromRoute({ workspaceId });
  }

  return Response.json(result);
}

type WorkerRequestBody = {
  workspaceId?: string;
  limit?: number | string;
};

async function parseBody(request: Request): Promise<WorkerRequestBody> {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return {};
  }

  try {
    return (await request.json()) as WorkerRequestBody;
  } catch {
    return {};
  }
}
