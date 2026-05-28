import { redirect } from "next/navigation";

import { CategoryCard } from "@/components/categories/category-card";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { prisma } from "@/database/prisma";
import { createCategoryAction } from "@/modules/categories/server/actions";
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
      <header className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[rgb(var(--primary))]">Expense Taxonomy</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-foreground">Categories</h1>
          <p className="mt-1 text-sm text-muted">Maintain clean categorization to improve reporting and budget visibility.</p>
        </div>

        <Card>
          <form action={createCategoryAction} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_12rem_auto]">
            <input type="hidden" name="workspaceId" value={workspaceId} />
            <Input name="name" placeholder="Add category name" minLength={2} maxLength={80} required />
            <Input name="color" placeholder="Color (optional)" maxLength={32} />
            <Input name="monthlyLimit" type="number" min={0} step="0.01" placeholder="Monthly limit" />
            <Button type="submit" className="sm:w-auto">
              Add Category
            </Button>
          </form>
        </Card>
      </header>

      {categories.length ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              workspaceId={workspaceId}
              category={{
                id: category.id,
                name: category.name,
                color: category.color,
                monthlyLimit: category.monthlyLimit !== null ? Number(category.monthlyLimit) : null,
                expenseCount: category._count.expenses,
              }}
            />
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
