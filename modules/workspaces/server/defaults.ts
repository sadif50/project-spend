import type { Prisma } from "@prisma/client";

type WorkspaceDefaultsInput = {
  workspaceId: string;
};

const DEFAULT_CATEGORIES = [
  { name: "Food", slug: "food", color: "#f59e0b", icon: "utensils", monthlyLimit: 600 },
  { name: "Transport", slug: "transport", color: "#06b6d4", icon: "car", monthlyLimit: 250 },
  { name: "Hosting", slug: "hosting", color: "#8b5cf6", icon: "server", monthlyLimit: 200 },
  { name: "Marketing", slug: "marketing", color: "#f43f5e", icon: "megaphone", monthlyLimit: 700 },
  { name: "Salary", slug: "salary", color: "#22c55e", icon: "wallet", monthlyLimit: null },
] as const;

function getCurrentMonthStartUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
}

export async function seedWorkspaceDefaults(tx: Prisma.TransactionClient, input: WorkspaceDefaultsInput) {
  const startsAt = getCurrentMonthStartUtc();

  for (const category of DEFAULT_CATEGORIES) {
    const createdCategory = await tx.category.create({
      data: {
        workspaceId: input.workspaceId,
        name: category.name,
        slug: category.slug,
        color: category.color,
        icon: category.icon,
        monthlyLimit: category.monthlyLimit,
      },
    });

    if (category.monthlyLimit) {
      await tx.budget.create({
        data: {
          workspaceId: input.workspaceId,
          categoryId: createdCategory.id,
          name: `${category.name} Monthly Budget`,
          period: "MONTHLY",
          amount: category.monthlyLimit,
          startsAt,
          alertPercent: 80,
        },
      });
    }
  }
}
