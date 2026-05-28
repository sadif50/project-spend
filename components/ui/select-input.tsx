import * as React from "react";

import { cn } from "@/lib/utils";

export function SelectInput({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-3 text-sm text-foreground outline-none focus:border-[rgb(var(--focus))]",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
