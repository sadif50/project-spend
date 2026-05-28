import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface)/0.95)] p-5 shadow-(--shadow-card) backdrop-blur",
        className,
      )}
      {...props}
    />
  );
}
