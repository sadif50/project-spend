import { redirect } from "next/navigation";

import { EmptyState } from "@/components/feedback/empty-state";
import { Card } from "@/components/ui/card";
import { prisma } from "@/database/prisma";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

type CategoriesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CategoriesPage({ searchParams }: CategoriesPageProps) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const resolvedSearchParams = await searchParams;
  const preferredWorkspaceId =
    typeof resolvedSearchParams.workspaceId === "string" ? resolvedSearchParams.workspaceId : session.user.defaultWorkspaceId;

  const workspaceId = await resolveWorkspaceIdForUser(session.user.id, preferredWorkspaceId);
  if (!workspaceId) {
    redirect("/onboarding");
  }

  const categories = await prisma.category.findMany({
    where: {
      workspaceId,
      archivedAt: null,
    },
    select: {
      id: true,
      name: true,
      color: true,
      monthlyLimit: true,
      _count: {
        select: {
          expenses: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[rgb(var(--primary))]">Expense Taxonomy</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-foreground">Categories</h1>
        <p className="mt-1 text-sm text-muted">Maintain clean categorization to improve reporting and budget visibility.</p>
      </header>

      {categories.length ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <Card key={category.id}>
              <div className="flex items-center gap-3">
                <span className="size-3 rounded-full bg-[rgb(var(--primary))]" aria-hidden />
                <h2 className="text-lg font-semibold text-foreground">{category.name}</h2>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted">Color</p>
                  <p className="font-semibold text-foreground">{category.color ?? "Default"}</p>
                </div>
                <div>
                  <p className="text-muted">Monthly limit</p>
                  <p className="font-semibold text-foreground">
                    {category.monthlyLimit
                      ? Number(category.monthlyLimit).toLocaleString(undefined, { maximumFractionDigits: 2 })
                      : "None"}
                  </p>
                </div>
                <div>
                  <p className="text-muted">Linked expenses</p>
                  <p className="font-semibold text-foreground">{category._count.expenses}</p>
                </div>
              </div>
            </Card>
          ))}
        </section>
      ) : (
        <EmptyState
          title="No categories yet"
          description="Create categories to classify expenses and improve analytics quality."
        />
      )}
    </main>
  );
}
