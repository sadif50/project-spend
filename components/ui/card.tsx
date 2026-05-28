import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-zinc-900/10 bg-white/70 p-5 shadow-sm backdrop-blur dark:border-zinc-100/10 dark:bg-zinc-950/60",
        className,
      )}
      {...props}
    />
  );
}
