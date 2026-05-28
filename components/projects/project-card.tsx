"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SelectInput } from "@/components/ui/select-input";
import { deleteProjectAction, updateProjectAction } from "@/modules/projects/server/actions";

const STATUS_LABELS: Record<string, string> = {
  PLANNING: "Planning",
  ACTIVE: "Active",
  ON_HOLD: "On Hold",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

type ProjectData = {
  id: string;
  name: string;
  status: string;
  budget: number | null;
  expenseCount: number;
  updatedAt: string;
};

type ProjectCardProps = {
  project: ProjectData;
  workspaceId: string;
};

export function ProjectCard({ project, workspaceId }: ProjectCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleUpdate(formData: FormData) {
    startTransition(async () => {
      await updateProjectAction(formData);
    });
  }

  function handleDelete(formData: FormData) {
    startTransition(async () => {
      await deleteProjectAction(formData);
    });
  }

  if (isEditing) {
    return (
      <Card>
        <p className="mb-3 text-sm font-semibold text-muted">Edit project</p>
        <form action={handleUpdate} className="space-y-3">
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="workspaceId" value={workspaceId} />
          <div className="space-y-1">
            <label className="text-xs text-muted" htmlFor={`name-${project.id}`}>
              Name
            </label>
            <Input
              id={`name-${project.id}`}
              name="name"
              defaultValue={project.name}
              minLength={2}
              maxLength={120}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted" htmlFor={`budget-${project.id}`}>
              Budget
            </label>
            <Input
              id={`budget-${project.id}`}
              name="budget"
              type="number"
              min={0}
              step="0.01"
              defaultValue={project.budget ?? ""}
              placeholder="No budget"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted" htmlFor={`status-${project.id}`}>
              Status
            </label>
            <SelectInput id={`status-${project.id}`} name="status" defaultValue={project.status}>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectInput>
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
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-foreground">{project.name}</h2>
          <span className="mt-1 inline-block rounded-full bg-[rgb(var(--surface-2))] px-2 py-0.5 text-xs font-medium text-muted">
            {STATUS_LABELS[project.status] ?? project.status}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)} disabled={isPending}>
            Edit
          </Button>
          <form action={handleDelete}>
            <input type="hidden" name="id" value={project.id} />
            <input type="hidden" name="workspaceId" value={workspaceId} />
            <Button size="sm" variant="ghost" type="submit" disabled={isPending}>
              Delete
            </Button>
          </form>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-muted">Budget</dt>
          <dd className="font-semibold text-foreground">
            {project.budget !== null ? project.budget.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "-"}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Expenses</dt>
          <dd className="font-semibold text-foreground">{project.expenseCount}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted">Updated {project.updatedAt}</p>
    </Card>
  );
}
