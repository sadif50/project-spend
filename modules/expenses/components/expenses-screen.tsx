"use client";
/* eslint-disable react-hooks/incompatible-library -- TanStack Table's hook intentionally returns handler functions */

import { useEffect, useMemo, useState } from "react";
import {
  flexRender,
  functionalUpdate,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";

type NamedOption = {
  id: string;
  name: string;
};

type ExpenseRecord = {
  id: string;
  workspaceId: string;
  title: string;
  amount: number;
  currency: string;
  type: "EXPENSE" | "INCOME" | "TRANSFER";
  categoryId: string | null;
  categoryName: string | null;
  projectId: string | null;
  projectName: string | null;
  paymentMethod: string | null;
  date: string;
  notes: string | null;
};

type ExpensesResponse = {
  items: ExpenseRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

type ExpenseDraft = {
  title: string;
  amount: string;
  currency: string;
  type: "EXPENSE" | "INCOME" | "TRANSFER";
  categoryId: string;
  projectId: string;
  paymentMethod: string;
  date: string;
  notes: string;
};

type ExpensesScreenProps = {
  workspaceId: string;
  categories: NamedOption[];
  projects: NamedOption[];
};

const defaultDraft = (): ExpenseDraft => ({
  title: "",
  amount: "",
  currency: "USD",
  type: "EXPENSE",
  categoryId: "",
  projectId: "",
  paymentMethod: "",
  date: new Date().toISOString().slice(0, 10),
  notes: "",
});

export function ExpensesScreen({ workspaceId, categories, projects }: ExpensesScreenProps) {
  const [items, setItems] = useState<ExpenseRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "EXPENSE" | "INCOME" | "TRANSFER">("ALL");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [projectFilter, setProjectFilter] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const [sorting, setSorting] = useState<SortingState>([{ id: "date", desc: true }]);

  const [draft, setDraft] = useState<ExpenseDraft>(defaultDraft);
  const [isSaving, setIsSaving] = useState(false);
  const [editing, setEditing] = useState<ExpenseRecord | null>(null);

  const sortBy = (sorting[0]?.id as "date" | "amount" | "title" | "createdAt" | undefined) ?? "date";
  const sortDir = sorting[0]?.desc ? "desc" : "asc";

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, typeFilter, categoryFilter, projectFilter, sortBy, sortDir]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadExpenses() {
      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          workspaceId,
          page: String(page),
          pageSize: "10",
          sortBy,
          sortDir,
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }
        if (typeFilter !== "ALL") {
          params.set("type", typeFilter);
        }
        if (categoryFilter) {
          params.set("categoryId", categoryFilter);
        }
        if (projectFilter) {
          params.set("projectId", projectFilter);
        }

        const response = await fetch(`/api/expenses?${params.toString()}`, {
          method: "GET",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load expenses");
        }

        const json = (await response.json()) as ExpensesResponse;
        setItems(json.items);
        setTotal(json.total);
        setTotalPages(Math.max(json.totalPages, 1));
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          const message = fetchError instanceof Error ? fetchError.message : "Unable to load expenses";
          setError(message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadExpenses();

    return () => {
      controller.abort();
    };
  }, [workspaceId, debouncedSearch, typeFilter, categoryFilter, projectFilter, page, sortBy, sortDir, reloadKey]);

  const columns = useMemo<ColumnDef<ExpenseRecord>[]>(
    () => [
      {
        accessorKey: "date",
        header: "Date",
        cell: ({ row }) => formatDate(row.original.date),
      },
      {
        accessorKey: "title",
        header: "Title",
        cell: ({ row }) => row.original.title,
      },
      {
        accessorKey: "categoryName",
        header: "Category",
        cell: ({ row }) => row.original.categoryName ?? "-",
      },
      {
        accessorKey: "projectName",
        header: "Project",
        cell: ({ row }) => row.original.projectName ?? "-",
      },
      {
        accessorKey: "type",
        header: "Type",
      },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => formatAmount(row.original.amount, row.original.currency),
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => setEditing(row.original)}>
              Edit
            </Button>
            <Button size="sm" variant="ghost" onClick={() => void onDeleteExpense(row.original.id)}>
              Delete
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: items,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    state: { sorting },
    onSortingChange: (updater) => {
      const next = functionalUpdate(updater, sorting);
      setSorting(next.length ? [next[0]!] : []);
    },
  });

  async function onCreateExpense(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workspaceId,
          title: draft.title,
          amount: Number(draft.amount),
          currency: draft.currency,
          type: draft.type,
          categoryId: draft.categoryId,
          projectId: draft.projectId,
          paymentMethod: draft.paymentMethod,
          date: draft.date,
          notes: draft.notes,
          tagsText: [],
          isRecurring: false,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to create expense");
      }

      setDraft(defaultDraft());
      setReloadKey((value) => value + 1);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Unable to create expense";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function onDeleteExpense(expenseId: string) {
    setError(null);

    const response = await fetch(`/api/expenses/${expenseId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setError("Unable to delete expense");
      return;
    }

    setReloadKey((value) => value + 1);
  }

  async function onUpdateExpense(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editing) {
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/expenses/${editing.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: editing.title,
          amount: editing.amount,
          currency: editing.currency,
          type: editing.type,
          categoryId: editing.categoryId ?? "",
          projectId: editing.projectId ?? "",
          paymentMethod: editing.paymentMethod ?? "",
          date: editing.date,
          notes: editing.notes ?? "",
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to update expense");
      }

      setEditing(null);
      setReloadKey((value) => value + 1);
    } catch (updateError) {
      const message = updateError instanceof Error ? updateError.message : "Unable to update expense";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-6 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-zinc-900 dark:text-zinc-100">Expenses</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
            Track transactions, filter quickly, and export monthly reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`/api/reports/csv?workspaceId=${workspaceId}`}
            className="inline-flex h-10 items-center rounded-xl bg-zinc-900/5 px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-900/10 dark:bg-zinc-100/10 dark:text-zinc-100"
          >
            Export CSV
          </a>
          <a
            href={`/api/reports/pdf?workspaceId=${workspaceId}`}
            className="inline-flex h-10 items-center rounded-xl bg-zinc-900/5 px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-900/10 dark:bg-zinc-100/10 dark:text-zinc-100"
          >
            Export PDF
          </a>
        </div>
      </header>

      <Card>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Add Expense</h2>
        <form className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4" onSubmit={onCreateExpense}>
          <Input
            placeholder="Title"
            value={draft.title}
            onChange={(event) => setDraft((value) => ({ ...value, title: event.target.value }))}
            required
          />
          <Input
            placeholder="Amount"
            type="number"
            min="0"
            step="0.01"
            value={draft.amount}
            onChange={(event) => setDraft((value) => ({ ...value, amount: event.target.value }))}
            required
          />
          <Input
            placeholder="Currency"
            maxLength={3}
            value={draft.currency}
            onChange={(event) => setDraft((value) => ({ ...value, currency: event.target.value.toUpperCase() }))}
            required
          />
          <select
            aria-label="Expense type"
            className="h-11 rounded-xl border border-zinc-900/10 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-100/10 dark:bg-zinc-950 dark:text-zinc-100"
            value={draft.type}
            onChange={(event) =>
              setDraft((value) => ({ ...value, type: event.target.value as ExpenseRecord["type"] }))
            }
          >
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
            <option value="TRANSFER">Transfer</option>
          </select>
          <select
            aria-label="Expense category"
            className="h-11 rounded-xl border border-zinc-900/10 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-100/10 dark:bg-zinc-950 dark:text-zinc-100"
            value={draft.categoryId}
            onChange={(event) => setDraft((value) => ({ ...value, categoryId: event.target.value }))}
          >
            <option value="">No category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Expense project"
            className="h-11 rounded-xl border border-zinc-900/10 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-100/10 dark:bg-zinc-950 dark:text-zinc-100"
            value={draft.projectId}
            onChange={(event) => setDraft((value) => ({ ...value, projectId: event.target.value }))}
          >
            <option value="">No project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <Input
            placeholder="Payment method"
            value={draft.paymentMethod}
            onChange={(event) => setDraft((value) => ({ ...value, paymentMethod: event.target.value }))}
          />
          <Input
            type="date"
            value={draft.date}
            onChange={(event) => setDraft((value) => ({ ...value, date: event.target.value }))}
            required
          />
          <Input
            className="lg:col-span-3"
            placeholder="Notes"
            value={draft.notes}
            onChange={(event) => setDraft((value) => ({ ...value, notes: event.target.value }))}
          />
          <div className="lg:col-span-4">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Create expense"}
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <Input placeholder="Search title or notes" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select
            aria-label="Filter by expense type"
            className="h-11 rounded-xl border border-zinc-900/10 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-100/10 dark:bg-zinc-950 dark:text-zinc-100"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)}
          >
            <option value="ALL">All types</option>
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
            <option value="TRANSFER">Transfer</option>
          </select>
          <select
            aria-label="Filter by category"
            className="h-11 rounded-xl border border-zinc-900/10 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-100/10 dark:bg-zinc-950 dark:text-zinc-100"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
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
            className="h-11 rounded-xl border border-zinc-900/10 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-100/10 dark:bg-zinc-950 dark:text-zinc-100"
            value={projectFilter}
            onChange={(event) => setProjectFilter(event.target.value)}
          >
            <option value="">All projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-190 border-collapse text-left text-sm">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-zinc-900/10 dark:border-zinc-100/10">
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    const sorted = header.column.getIsSorted();

                    return (
                      <th key={header.id} className="py-3 pr-4 font-medium text-zinc-600 dark:text-zinc-300">
                        {canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {sorted === "asc" ? "↑" : sorted === "desc" ? "↓" : ""}
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td className="py-6 text-zinc-500" colSpan={7}>
                    Loading expenses...
                  </td>
                </tr>
              ) : table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="border-b border-zinc-900/5 dark:border-zinc-100/10">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="py-3 pr-4 text-zinc-800 dark:text-zinc-100">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="py-6 text-zinc-500" colSpan={7}>
                    No expenses found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-600 dark:text-zinc-300">
          <p>
            Showing page {page} of {totalPages} ({total} total records)
          </p>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>

      {editing ? (
        <Card>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Edit Expense</h2>
          <form className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4" onSubmit={onUpdateExpense}>
            <Input
              value={editing.title}
              onChange={(event) => setEditing((value) => (value ? { ...value, title: event.target.value } : value))}
              required
            />
            <Input
              type="number"
              min="0"
              step="0.01"
              value={editing.amount}
              onChange={(event) =>
                setEditing((value) => (value ? { ...value, amount: Number(event.target.value) } : value))
              }
              required
            />
            <Input
              value={editing.currency}
              maxLength={3}
              onChange={(event) =>
                setEditing((value) => (value ? { ...value, currency: event.target.value.toUpperCase() } : value))
              }
              required
            />
            <select
              aria-label="Edit expense type"
              className="h-11 rounded-xl border border-zinc-900/10 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-100/10 dark:bg-zinc-950 dark:text-zinc-100"
              value={editing.type}
              onChange={(event) =>
                setEditing((value) =>
                  value ? { ...value, type: event.target.value as ExpenseRecord["type"] } : value,
                )
              }
            >
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
              <option value="TRANSFER">Transfer</option>
            </select>
            <select
              aria-label="Edit expense category"
              className="h-11 rounded-xl border border-zinc-900/10 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-100/10 dark:bg-zinc-950 dark:text-zinc-100"
              value={editing.categoryId ?? ""}
              onChange={(event) =>
                setEditing((value) => (value ? { ...value, categoryId: event.target.value || null } : value))
              }
            >
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Edit expense project"
              className="h-11 rounded-xl border border-zinc-900/10 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-100/10 dark:bg-zinc-950 dark:text-zinc-100"
              value={editing.projectId ?? ""}
              onChange={(event) =>
                setEditing((value) => (value ? { ...value, projectId: event.target.value || null } : value))
              }
            >
              <option value="">No project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <Input
              value={editing.paymentMethod ?? ""}
              onChange={(event) =>
                setEditing((value) => (value ? { ...value, paymentMethod: event.target.value || null } : value))
              }
            />
            <Input
              type="date"
              value={editing.date.slice(0, 10)}
              onChange={(event) =>
                setEditing((value) => (value ? { ...value, date: event.target.value } : value))
              }
              required
            />
            <Input
              className="lg:col-span-3"
              value={editing.notes ?? ""}
              onChange={(event) =>
                setEditing((value) => (value ? { ...value, notes: event.target.value || null } : value))
              }
            />
            <div className="flex items-center gap-2 lg:col-span-4">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save changes"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {error ? <p className="text-sm text-rose-500">{error}</p> : null}
    </main>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return date.toLocaleDateString();
}

function formatAmount(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}
