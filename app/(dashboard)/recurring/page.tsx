import { redirect } from "next/navigation";

import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SelectInput } from "@/components/ui/select-input";
import { prisma } from "@/database/prisma";
import {
  createRecurringExpenseAction,
  deleteRecurringAction,
  toggleRecurringStatusAction,
} from "@/modules/recurring/server/actions";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

type RecurringPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function RecurringPage({ searchParams }: RecurringPageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const resolvedSearchParams = await searchParams;
  const preferredWorkspaceId =
    typeof resolvedSearchParams.workspaceId === "string" ? resolvedSearchParams.workspaceId : session.user.defaultWorkspaceId;

  const workspaceId = await resolveWorkspaceIdForUser(session.user.id, preferredWorkspaceId);
  if (!workspaceId) redirect("/onboarding");

  const [recurringItems, categories, projects] = await prisma.$transaction([
    prisma.recurringExpense.findMany({
      where: { workspaceId },
      include: {
        category: { select: { name: true } },
        project: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      where: { workspaceId, archivedAt: null },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.project.findMany({
      where: { workspaceId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <main className="space-y-6">
      <header className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[rgb(var(--primary))]">Automation</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-foreground">Recurring Expenses</h1>
          <p className="mt-1 text-sm text-muted">
            Define repeating transactions that are auto-generated on schedule by the worker.
          </p>
        </div>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-foreground">New Recurring Expense</h2>
          <form action={createRecurringExpenseAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input type="hidden" name="workspaceId" value={workspaceId} />
            <Input name="title" placeholder="Title" minLength={2} maxLength={140} required />
            <Input name="amount" type="number" min={0.01} step="0.01" placeholder="Amount" required />
            <Input name="currency" placeholder="Currency" maxLength={3} defaultValue="USD" required />
            <SelectInput name="type" defaultValue="EXPENSE">
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
              <option value="TRANSFER">Transfer</option>
            </SelectInput>
            <SelectInput name="frequency" defaultValue="MONTHLY">
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
              <option value="YEARLY">Yearly</option>
            </SelectInput>
            <Input name="interval" type="number" min={1} max={24} defaultValue="1" placeholder="Every N periods" />
            <Input name="startDate" type="date" defaultValue={todayStr} required />
            <Input name="endDate" type="date" placeholder="End date (optional)" />
            <SelectInput name="categoryId" defaultValue="">
              <option value="">No category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </SelectInput>
            <SelectInput name="projectId" defaultValue="">
              <option value="">No project</option>
              {projects.map((proj) => (
                <option key={proj.id} value={proj.id}>
                  {proj.name}
                </option>
              ))}
            </SelectInput>
            <Input name="paymentMethod" placeholder="Payment method (optional)" maxLength={60} />
            <div>
              <Button type="submit" className="w-full">
                Create Recurring
              </Button>
            </div>
          </form>
        </Card>
      </header>

      {recurringItems.length ? (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm" style={{ minWidth: "56rem" }}>
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="py-3 pr-4 font-medium text-muted">Title</th>
                  <th className="py-3 pr-4 font-medium text-muted">Amount</th>
                  <th className="py-3 pr-4 font-medium text-muted">Schedule</th>
                  <th className="py-3 pr-4 font-medium text-muted">Category</th>
                  <th className="py-3 pr-4 font-medium text-muted">Next Run</th>
                  <th className="py-3 pr-4 font-medium text-muted">Status</th>
                  <th className="py-3 pr-4"></th>
                </tr>
              </thead>
              <tbody>
                {recurringItems.map((item) => (
                  <tr key={item.id} className="border-b border-[rgb(var(--border))/0.6]">
                    <td className="py-3 pr-4 font-medium text-foreground">{item.title}</td>
                    <td className="py-3 pr-4 text-foreground">
                      {Number(item.amount).toLocaleString(undefined, { maximumFractionDigits: 2 })} {item.currency}
                    </td>
                    <td className="py-3 pr-4 text-muted">
                      Every {item.interval > 1 ? `${item.interval} ` : ""}
                      {item.frequency.toLowerCase()}
                    </td>
                    <td className="py-3 pr-4 text-muted">{item.category?.name ?? item.project?.name ?? "-"}</td>
                    <td className="py-3 pr-4 text-muted">{item.nextRunAt.toLocaleDateString()}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          item.status === "ACTIVE"
                            ? "bg-[rgb(var(--success)/0.12)] text-[rgb(var(--success))]"
                            : item.status === "PAUSED"
                              ? "bg-[rgb(var(--warning)/0.12)] text-[rgb(var(--warning))]"
                              : "bg-[rgb(var(--surface-2))] text-muted"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-1">
                        {item.status !== "ENDED" && (
                          <form action={toggleRecurringStatusAction}>
                            <input type="hidden" name="id" value={item.id} />
                            <input type="hidden" name="workspaceId" value={workspaceId} />
                            <Button size="sm" variant="secondary" type="submit">
                              {item.status === "ACTIVE" ? "Pause" : "Resume"}
                            </Button>
                          </form>
                        )}
                        <form action={deleteRecurringAction}>
                          <input type="hidden" name="id" value={item.id} />
                          <input type="hidden" name="workspaceId" value={workspaceId} />
                          <Button size="sm" variant="ghost" type="submit">
                            Delete
                          </Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState
          title="No recurring expenses yet"
          description="Set up recurring expenses above to automatically generate transactions on a schedule."
        />
      )}
    </main>
  );
}
