import { redirect } from "next/navigation";

import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SelectInput } from "@/components/ui/select-input";
import { prisma } from "@/database/prisma";
import { createBudgetAction, deleteBudgetAction } from "@/modules/budgets/server/actions";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

type BudgetsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BudgetsPage({ searchParams }: BudgetsPageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const resolvedSearchParams = await searchParams;
  const preferredWorkspaceId =
    typeof resolvedSearchParams.workspaceId === "string" ? resolvedSearchParams.workspaceId : session.user.defaultWorkspaceId;

  const workspaceId = await resolveWorkspaceIdForUser(session.user.id, preferredWorkspaceId);
  if (!workspaceId) redirect("/onboarding");

  const [budgets, categories, projects] = await prisma.$transaction([
    prisma.budget.findMany({
      where: { workspaceId },
      include: {
        category: { select: { name: true } },
        project: { select: { name: true } },
      },
      orderBy: { startsAt: "desc" },
      take: 50,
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
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[rgb(var(--primary))]">Allocation Controls</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-foreground">Budgets</h1>
          <p className="mt-1 text-sm text-muted">Set guardrails by category or project and track usage against planned spend.</p>
        </div>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-foreground">New Budget</h2>
          <form action={createBudgetAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input type="hidden" name="workspaceId" value={workspaceId} />
            <Input name="name" placeholder="Budget name" minLength={2} maxLength={120} required />
            <Input name="amount" type="number" min={0.01} step="0.01" placeholder="Amount" required />
            <SelectInput name="period" defaultValue="MONTHLY">
              <option value="MONTHLY">Monthly</option>
              <option value="QUARTERLY">Quarterly</option>
              <option value="YEARLY">Yearly</option>
              <option value="CUSTOM">Custom</option>
            </SelectInput>
            <Input name="startsAt" type="date" defaultValue={todayStr} required />
            <Input name="endsAt" type="date" placeholder="End date (optional)" />
            <Input name="alertPercent" type="number" min={1} max={100} defaultValue="80" placeholder="Alert threshold %" />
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
            <div>
              <Button type="submit" className="w-full">
                Add Budget
              </Button>
            </div>
          </form>
        </Card>
      </header>

      {budgets.length ? (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm" style={{ minWidth: "52rem" }}>
              <thead>
                <tr className="border-b border-[rgb(var(--border))]">
                  <th className="py-3 pr-4 font-medium text-muted">Name</th>
                  <th className="py-3 pr-4 font-medium text-muted">Scope</th>
                  <th className="py-3 pr-4 font-medium text-muted">Period</th>
                  <th className="py-3 pr-4 font-medium text-muted">Amount</th>
                  <th className="py-3 pr-4 font-medium text-muted">Alert</th>
                  <th className="py-3 pr-4 font-medium text-muted">Starts</th>
                  <th className="py-3 pr-4"></th>
                </tr>
              </thead>
              <tbody>
                {budgets.map((budget) => (
                  <tr key={budget.id} className="border-b border-[rgb(var(--border))/0.6]">
                    <td className="py-3 pr-4 font-medium text-foreground">{budget.name}</td>
                    <td className="py-3 pr-4 text-foreground">
                      {budget.project?.name ?? budget.category?.name ?? "Workspace"}
                    </td>
                    <td className="py-3 pr-4 text-muted">{budget.period}</td>
                    <td className="py-3 pr-4 text-foreground">
                      {Number(budget.amount).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 pr-4 text-muted">{budget.alertPercent}%</td>
                    <td className="py-3 pr-4 text-muted">{budget.startsAt.toLocaleDateString()}</td>
                    <td className="py-3 pr-4">
                      <form action={deleteBudgetAction}>
                        <input type="hidden" name="id" value={budget.id} />
                        <input type="hidden" name="workspaceId" value={workspaceId} />
                        <Button size="sm" variant="ghost" type="submit">
                          Delete
                        </Button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState title="No budgets configured" description="Use the form above to create your first budget." />
      )}
    </main>
  );
}


