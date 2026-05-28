"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  ChartNoAxesColumn,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  FolderKanban,
  LayoutDashboard,
  Menu,
  Plus,
  ReceiptText,
  Repeat,
  Settings,
  Tags,
  WalletCards,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ComponentType, ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WorkspaceSwitcher } from "@/components/layout/workspace-switcher";
import { CommandPalette } from "@/components/layout/command-palette";

type WorkspaceOption = {
  id: string;
  name: string;
  role: string;
};

type AppShellProps = {
  children: ReactNode;
  workspaces: WorkspaceOption[];
  fallbackWorkspaceId: string;
};

type NavItem = {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
};

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Expenses", href: "/expenses", icon: ReceiptText },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Categories", href: "/categories", icon: Tags },
  { label: "Budgets", href: "/budgets", icon: WalletCards },
  { label: "Recurring", href: "/recurring", icon: Repeat },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Analytics", href: "/analytics", icon: ChartNoAxesColumn },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function AppShell({ children, workspaces, fallbackWorkspaceId }: AppShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  const workspaceId = searchParams.get("workspaceId") ?? fallbackWorkspaceId;

  const links = useMemo(() => {
    return navItems.map((item) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("workspaceId", workspaceId);
      const queryString = params.toString();
      const href = queryString ? `${item.href}?${queryString}` : item.href;
      return {
        ...item,
        href,
        active: pathname === item.href || pathname.startsWith(`${item.href}/`),
      };
    });
  }, [pathname, searchParams, workspaceId]);

  const commandItems = useMemo(() => {
    return [
      ...links.map((link) => ({
        id: `route-${link.label.toLowerCase()}`,
        label: link.label,
        description: `Go to ${link.label}`,
        keywords: `navigate ${link.label.toLowerCase()}`,
        href: link.href,
      })),
      {
        id: "quick-add-expense",
        label: "Quick Add Expense",
        description: "Open the expenses page and add a transaction",
        keywords: "new add expense",
        href: workspaceId ? `/expenses?workspaceId=${workspaceId}` : "/expenses",
      },
      {
        id: "open-dashboard",
        label: "Open Dashboard",
        description: "Jump to the workspace dashboard",
        keywords: "overview home",
        href: workspaceId ? `/dashboard?workspaceId=${workspaceId}` : "/dashboard",
      },
    ];
  }, [links, workspaceId]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const isCommand = event.metaKey || event.ctrlKey;

      if (isCommand && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandPaletteOpen((value) => !value);
      }

      if (event.key.toLowerCase() === "n" && !isCommand) {
        const target = event.target as HTMLElement | null;
        const isTypingInInput =
          target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.tagName === "SELECT";

        if (!isTypingInInput) {
          event.preventDefault();
          setCommandPaletteOpen(true);
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_0%_0%,rgba(14,165,233,0.09),transparent_42%),radial-gradient(circle_at_100%_0%,rgba(16,185,129,0.08),transparent_30%),rgb(var(--bg))]">
      <div className="flex min-h-screen">
        <motion.aside
          animate={{ width: collapsed ? 88 : 272 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="hidden flex-col border-r border-[rgb(var(--border))] bg-[rgb(var(--surface)/0.94)] backdrop-blur md:flex"
        >
          <div className="flex h-16 items-center justify-between gap-2 border-b border-[rgb(var(--border))] px-3">
            {collapsed ? (
              <WorkspaceSwitcher workspaces={workspaces} fallbackWorkspaceId={fallbackWorkspaceId} compact />
            ) : (
              <div className="w-full">
                <WorkspaceSwitcher workspaces={workspaces} fallbackWorkspaceId={fallbackWorkspaceId} />
              </div>
            )}
            <Button variant="ghost" size="sm" onClick={() => setCollapsed((value) => !value)} aria-label="Toggle sidebar">
              {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
            </Button>
          </div>

          <nav className="flex-1 space-y-1 p-3">
            {links.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    item.active
                      ? "bg-[rgb(var(--primary)/0.12)] text-foreground"
                      : "text-muted hover:bg-[rgb(var(--surface-2))] hover:text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <motion.span
                    initial={false}
                    animate={{ opacity: collapsed ? 0 : 1, width: collapsed ? 0 : "auto" }}
                    className="overflow-hidden whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-[rgb(var(--border))] p-3">
            <Link
              href={workspaceId ? `/expenses?workspaceId=${workspaceId}` : "/expenses"}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[rgb(var(--primary))] px-3 py-2 text-sm font-semibold text-[rgb(var(--primary-foreground))] shadow-sm transition-colors hover:opacity-95"
            >
              <Plus className="size-4" />
              <span className={cn(collapsed && "sr-only")}>Quick Add</span>
            </Link>
          </div>
        </motion.aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <button
              type="button"
              aria-label="Close navigation"
              className="absolute inset-0 bg-black/45"
              onClick={() => setMobileOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 w-72 border-r border-[rgb(var(--border))] bg-surface p-4">
              <div className="mb-4 flex items-center justify-between">
                <WorkspaceSwitcher workspaces={workspaces} fallbackWorkspaceId={fallbackWorkspaceId} />
                <Button variant="ghost" size="sm" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X className="size-4" />
                </Button>
              </div>
              <nav className="space-y-1">
                {links.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                        item.active
                          ? "bg-[rgb(var(--primary)/0.12)] text-foreground"
                          : "text-muted",
                      )}
                      onClick={() => setMobileOpen(false)}
                    >
                      <Icon className="size-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        ) : null}

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-[rgb(var(--border))] bg-[rgb(var(--surface)/0.88)] backdrop-blur">
            <div className="mx-auto flex h-16 w-full max-w-350 items-center justify-between gap-3 px-4 md:px-6">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
                  <Menu className="size-4" />
                </Button>
                <span className="hidden text-sm font-semibold text-muted md:inline">Project Spend</span>
              </div>

              <div className="hidden w-full max-w-md items-center gap-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface-2))] px-3 py-2 md:flex">
                <CircleDollarSign className="size-4 text-muted" />
                <button
                  type="button"
                  onClick={() => setCommandPaletteOpen(true)}
                  className="w-full text-left text-sm text-muted"
                >
                  Search, jump, or run a command (Ctrl+K)
                </button>
              </div>

              <Link
                href={workspaceId ? `/expenses?workspaceId=${workspaceId}` : "/expenses"}
                className="inline-flex items-center gap-2 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface-2))] px-3 py-2 text-sm font-medium text-foreground hover:bg-surface"
              >
                <Plus className="size-4" />
                <span className="hidden sm:inline">Quick Add</span>
              </Link>
            </div>
          </header>

          <div className="mx-auto w-full max-w-350 flex-1 px-4 py-6 md:px-6 md:py-8">{children}</div>
        </div>
      </div>

      <CommandPalette open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen} commands={commandItems} />
    </div>
  );
}
