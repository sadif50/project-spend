"use client";

import { SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type NamedOption = {
  id: string;
  name: string;
};

type FilterBarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  typeFilter: "ALL" | "EXPENSE" | "INCOME" | "TRANSFER";
  onTypeFilterChange: (value: "ALL" | "EXPENSE" | "INCOME" | "TRANSFER") => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  projectFilter: string;
  onProjectFilterChange: (value: string) => void;
  categories: NamedOption[];
  projects: NamedOption[];
};

export function FilterBar({
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  projectFilter,
  onProjectFilterChange,
  categories,
  projects,
}: FilterBarProps) {
  const hasActiveFilters = Boolean(search || typeFilter !== "ALL" || categoryFilter || projectFilter);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-[rgb(var(--text))]">
        <SlidersHorizontal className="size-4 text-[rgb(var(--text-muted))]" />
        Filters
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <Input placeholder="Search title or notes" value={search} onChange={(event) => onSearchChange(event.target.value)} />

        <select
          aria-label="Filter by expense type"
          className="h-11 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-3 text-sm text-[rgb(var(--text))] outline-none"
          value={typeFilter}
          onChange={(event) => onTypeFilterChange(event.target.value as "ALL" | "EXPENSE" | "INCOME" | "TRANSFER")}
        >
          <option value="ALL">All types</option>
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
          <option value="TRANSFER">Transfer</option>
        </select>

        <select
          aria-label="Filter by category"
          className="h-11 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-3 text-sm text-[rgb(var(--text))] outline-none"
          value={categoryFilter}
          onChange={(event) => onCategoryFilterChange(event.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by project"
          className="h-11 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-3 text-sm text-[rgb(var(--text))] outline-none"
          value={projectFilter}
          onChange={(event) => onProjectFilterChange(event.target.value)}
        >
          <option value="">All projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            onSearchChange("");
            onTypeFilterChange("ALL");
            onCategoryFilterChange("");
            onProjectFilterChange("");
          }}
        >
          <X className="size-4" />
          Clear filters
        </Button>
      ) : null}
    </div>
  );
}
