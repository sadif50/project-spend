"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { archiveCategoryAction, updateCategoryAction } from "@/modules/categories/server/actions";

type CategoryData = {
  id: string;
  name: string;
  color: string | null;
  monthlyLimit: number | null;
  expenseCount: number;
};

type CategoryCardProps = {
  category: CategoryData;
  workspaceId: string;
};

export function CategoryCard({ category, workspaceId }: CategoryCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleUpdate(formData: FormData) {
    startTransition(async () => {
      await updateCategoryAction(formData);
    });
  }

  function handleArchive(formData: FormData) {
    startTransition(async () => {
      await archiveCategoryAction(formData);
    });
  }

  if (isEditing) {
    return (
      <Card>
        <p className="mb-3 text-sm font-semibold text-muted">Edit category</p>
        <form action={handleUpdate} className="space-y-3">
          <input type="hidden" name="id" value={category.id} />
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <div className="space-y-1">
            <label className="text-xs text-muted" htmlFor={`name-${category.id}`}>
              Name
            </label>
            <Input
              id={`name-${category.id}`}
              name="name"
              defaultValue={category.name}
              minLength={2}
              maxLength={80}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted" htmlFor={`color-${category.id}`}>
              Color
            </label>
            <Input
              id={`color-${category.id}`}
              name="color"
              defaultValue={category.color ?? ""}
              placeholder="#hex or color name"
              maxLength={32}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted" htmlFor={`limit-${category.id}`}>
              Monthly limit
            </label>
            <Input
              id={`limit-${category.id}`}
              name="monthlyLimit"
              type="number"
              min={0}
              step="0.01"
              defaultValue={category.monthlyLimit ?? ""}
              placeholder="No limit"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? "Saving..." : "Save"}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setIsEditing(false)} disabled={isPending}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="mt-0.5 size-3 shrink-0 rounded-full bg-[rgb(var(--primary))]" aria-hidden />
          <h2 className="truncate text-lg font-semibold text-foreground">{category.name}</h2>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)} disabled={isPending}>
            Edit
          </Button>
          <form action={handleArchive}>
            <input type="hidden" name="id" value={category.id} />
            <input type="hidden" name="workspaceId" value={workspaceId} />
            <Button size="sm" variant="ghost" type="submit" disabled={isPending}>
              Archive
            </Button>
          </form>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <div>
          <dt className="text-muted">Color</dt>
          <dd className="font-semibold text-foreground">{category.color ?? "Default"}</dd>
        </div>
        <div>
          <dt className="text-muted">Monthly limit</dt>
          <dd className="font-semibold text-foreground">
            {category.monthlyLimit !== null
              ? category.monthlyLimit.toLocaleString(undefined, { maximumFractionDigits: 2 })
              : "None"}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Expenses</dt>
          <dd className="font-semibold text-foreground">{category.expenseCount}</dd>
        </div>
      </dl>
    </Card>
  );
}
