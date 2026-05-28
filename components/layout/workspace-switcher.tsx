"use client";

import { BriefcaseBusiness } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type WorkspaceOption = {
  id: string;
  name: string;
  role: string;
};

type WorkspaceSwitcherProps = {
  workspaces: WorkspaceOption[];
  fallbackWorkspaceId: string;
  compact?: boolean;
};

export function WorkspaceSwitcher({ workspaces, fallbackWorkspaceId, compact = false }: WorkspaceSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeWorkspaceId = searchParams.get("workspaceId") ?? fallbackWorkspaceId;

  function onWorkspaceChange(workspaceId: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("workspaceId", workspaceId);
    const queryString = params.toString();

    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  }

  return (
    <label className="flex items-center gap-2">
      <span className="sr-only">Select workspace</span>
      <BriefcaseBusiness className="size-4 text-[rgb(var(--text-muted))]" aria-hidden />
      <select
        aria-label="Workspace"
        className={
          compact
            ? "h-9 w-11 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-1 text-sm text-[rgb(var(--text))] shadow-xs outline-none"
            : "h-10 w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-3 text-sm font-medium text-[rgb(var(--text))] shadow-xs outline-none"
        }
        value={activeWorkspaceId}
        onChange={(event) => onWorkspaceChange(event.target.value)}
      >
        {workspaces.map((workspace) => (
          <option key={workspace.id} value={workspace.id}>
            {compact ? workspace.name.slice(0, 1).toUpperCase() : `${workspace.name} (${workspace.role})`}
          </option>
        ))}
      </select>
    </label>
  );
}
