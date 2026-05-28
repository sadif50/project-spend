import * as React from "react";

import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "h-11 w-full rounded-xl border border-zinc-900/10 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none placeholder:text-zinc-400 focus:border-sky-400 dark:border-zinc-100/10 dark:bg-zinc-950 dark:text-zinc-100",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
