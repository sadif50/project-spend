import * as React from "react";

import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "h-11 w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-3 text-sm text-[rgb(var(--text))] shadow-xs outline-none placeholder:text-[rgb(var(--text-muted))] focus:border-[rgb(var(--focus))]",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
