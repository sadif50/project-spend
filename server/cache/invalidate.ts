import { revalidatePath, revalidateTag, updateTag } from "next/cache";

import { cacheTags, toYearMonth } from "@/server/cache/tags";

type InvalidateExpenseMutationArgs = {
  workspaceId: string;
  expenseId?: string;
  categoryId?: string | null;
  projectId?: string | null;
  date?: Date;
};

type InvalidateBudgetMutationArgs = {
  workspaceId: string;
  projectId?: string | null;
  categoryId?: string | null;
};

type InvalidateCategoryMutationArgs = {
  workspaceId: string;
  categoryId?: string;
};

type InvalidateProjectMutationArgs = {
  workspaceId: string;
  projectId?: string;
};

export function invalidateExpenseMutationFromRoute(args: InvalidateExpenseMutationArgs) {
  revalidateTag(cacheTags.expenses(args.workspaceId), "max");
  revalidateTag(cacheTags.dashboard(args.workspaceId), "max");
  revalidateTag(cacheTags.reports(args.workspaceId), "max");

  if (args.expenseId) {
    revalidateTag(cacheTags.expense(args.workspaceId, args.expenseId), "max");
  }

  if (args.categoryId) {
    revalidateTag(cacheTags.category(args.workspaceId, args.categoryId), "max");
    revalidateTag(cacheTags.categories(args.workspaceId), "max");
  }

  if (args.projectId) {
    revalidateTag(cacheTags.project(args.workspaceId, args.projectId), "max");
    revalidateTag(cacheTags.projects(args.workspaceId), "max");
  }

  if (args.date) {
    revalidateTag(cacheTags.analyticsMonth(args.workspaceId, toYearMonth(args.date)), "max");
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
}

export function invalidateExpenseMutationFromAction(args: InvalidateExpenseMutationArgs) {
  updateTag(cacheTags.expenses(args.workspaceId));
  updateTag(cacheTags.dashboard(args.workspaceId));
  updateTag(cacheTags.reports(args.workspaceId));

  if (args.expenseId) {
    updateTag(cacheTags.expense(args.workspaceId, args.expenseId));
  }

  if (args.categoryId) {
    updateTag(cacheTags.category(args.workspaceId, args.categoryId));
    updateTag(cacheTags.categories(args.workspaceId));
  }

  if (args.projectId) {
    updateTag(cacheTags.project(args.workspaceId, args.projectId));
    updateTag(cacheTags.projects(args.workspaceId));
  }

  if (args.date) {
    updateTag(cacheTags.analyticsMonth(args.workspaceId, toYearMonth(args.date)));
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
}

export function invalidateBudgetMutationFromAction(args: InvalidateBudgetMutationArgs) {
  updateTag(cacheTags.budgets(args.workspaceId));
  updateTag(cacheTags.dashboard(args.workspaceId));

  if (args.projectId) {
    updateTag(cacheTags.project(args.workspaceId, args.projectId));
    updateTag(cacheTags.projects(args.workspaceId));
  }

  if (args.categoryId) {
    updateTag(cacheTags.category(args.workspaceId, args.categoryId));
    updateTag(cacheTags.categories(args.workspaceId));
  }

  revalidatePath("/dashboard");
  revalidatePath("/budgets");
}

export function invalidateBudgetMutationFromRoute(args: InvalidateBudgetMutationArgs) {
  revalidateTag(cacheTags.budgets(args.workspaceId), "max");
  revalidateTag(cacheTags.dashboard(args.workspaceId), "max");

  if (args.projectId) {
    revalidateTag(cacheTags.project(args.workspaceId, args.projectId), "max");
    revalidateTag(cacheTags.projects(args.workspaceId), "max");
  }

  if (args.categoryId) {
    revalidateTag(cacheTags.category(args.workspaceId, args.categoryId), "max");
    revalidateTag(cacheTags.categories(args.workspaceId), "max");
  }

  revalidatePath("/dashboard");
}

export function invalidateCategoryMutationFromRoute(args: InvalidateCategoryMutationArgs) {
  revalidateTag(cacheTags.categories(args.workspaceId), "max");
  revalidateTag(cacheTags.dashboard(args.workspaceId), "max");

  if (args.categoryId) {
    revalidateTag(cacheTags.category(args.workspaceId, args.categoryId), "max");
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  revalidatePath("/categories");
}

export function invalidateCategoryMutationFromAction(args: InvalidateCategoryMutationArgs) {
  updateTag(cacheTags.categories(args.workspaceId));
  updateTag(cacheTags.dashboard(args.workspaceId));

  if (args.categoryId) {
    updateTag(cacheTags.category(args.workspaceId, args.categoryId));
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  revalidatePath("/categories");
}

export function invalidateProjectMutationFromRoute(args: InvalidateProjectMutationArgs) {
  revalidateTag(cacheTags.projects(args.workspaceId), "max");
  revalidateTag(cacheTags.dashboard(args.workspaceId), "max");

  if (args.projectId) {
    revalidateTag(cacheTags.project(args.workspaceId, args.projectId), "max");
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  revalidatePath("/projects");
}

export function invalidateProjectMutationFromAction(args: InvalidateProjectMutationArgs) {
  updateTag(cacheTags.projects(args.workspaceId));
  updateTag(cacheTags.dashboard(args.workspaceId));

  if (args.projectId) {
    updateTag(cacheTags.project(args.workspaceId, args.projectId));
  }

  revalidatePath("/expenses");
  revalidatePath("/dashboard");
  revalidatePath("/projects");
}
