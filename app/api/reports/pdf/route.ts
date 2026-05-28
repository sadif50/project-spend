import { exportExpensesPdf } from "@/modules/reports/server/export-pdf";
import { resolveWorkspaceIdForUser, requireWorkspaceAccess } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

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

  await requireWorkspaceAccess(session.user.id, workspaceId);

  const from = parseDate(searchParams.get("from")) ?? startOfCurrentMonth();
  const to = parseDate(searchParams.get("to")) ?? new Date();

  const pdfBytes = await exportExpensesPdf({ workspaceId, from, to });
  const pdfBody = new Uint8Array(pdfBytes);

  return new Response(pdfBody, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="expenses-${from.toISOString().slice(0, 10)}-${to.toISOString().slice(0, 10)}.pdf"`,
    },
  });
}

function parseDate(value: string | null) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
}

function startOfCurrentMonth() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
}
