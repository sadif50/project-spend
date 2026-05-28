"use client";

import { TriangleAlert } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type ErrorStateProps = {
  title?: string;
  description?: string;
  onRetry?: () => void;
};

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this section. Try again.",
  onRetry,
}: ErrorStateProps) {
  return (
    <Card className="flex min-h-56 flex-col items-center justify-center gap-4 text-center">
      <TriangleAlert className="size-8 text-[rgb(var(--warning))]" />
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
        <p className="max-w-md text-sm text-muted">{description}</p>
      </div>
      {onRetry ? (
        <Button type="button" variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </Card>
  );
}
