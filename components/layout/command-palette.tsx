"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type CommandItem = {
  id: string;
  label: string;
  description: string;
  keywords: string;
  href: string;
};

type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: CommandItem[];
};

export function CommandPalette({ open, onOpenChange, commands }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filtered = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim();
    if (!normalizedQuery) {
      return commands;
    }

    return commands.filter((command) => {
      return (
        command.label.toLowerCase().includes(normalizedQuery) ||
        command.description.toLowerCase().includes(normalizedQuery) ||
        command.keywords.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [commands, query]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChange(false);
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setSelectedIndex((value) => {
          if (!filtered.length) {
            return 0;
          }

          return (value + 1) % filtered.length;
        });
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setSelectedIndex((value) => {
          if (!filtered.length) {
            return 0;
          }

          return (value - 1 + filtered.length) % filtered.length;
        });
      }

      if (event.key === "Enter") {
        const selected = filtered[selectedIndex];
        if (selected) {
          event.preventDefault();
          onOpenChange(false);
          router.push(selected.href);
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [filtered, onOpenChange, open, router, selectedIndex]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-80 flex items-start justify-center bg-black/45 p-4 pt-[12vh]" role="dialog" aria-modal>
      <button
        type="button"
        aria-label="Close command palette"
        className="absolute inset-0"
        onClick={() => onOpenChange(false)}
      />

      <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-[rgb(var(--border))] bg-surface shadow-(--shadow-elevated)">
        <div className="flex items-center gap-2 border-b border-[rgb(var(--border))] px-4 py-3">
          <Search className="size-4 text-muted" />
          <input
            autoFocus
            aria-label="Search commands"
            placeholder="Search commands, pages, and quick actions..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
            }}
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
          />
        </div>

        <ul className="max-h-[48vh] overflow-y-auto p-2">
          {filtered.length ? (
            filtered.map((command, index) => (
              <li key={command.id}>
                <button
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    router.push(command.href);
                  }}
                  className={`w-full rounded-xl px-3 py-2 text-left transition-colors ${
                    index === selectedIndex
                      ? "bg-[rgb(var(--primary)/0.12)] text-foreground"
                      : "text-foreground hover:bg-[rgb(var(--surface-2))]"
                  }`}
                >
                  <p className="text-sm font-medium">{command.label}</p>
                  <p className="text-xs text-muted">{command.description}</p>
                </button>
              </li>
            ))
          ) : (
            <li className="px-3 py-4 text-sm text-muted">No commands found.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
