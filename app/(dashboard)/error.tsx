"use client";

import { useEffect } from "react";

import { ErrorState } from "@/components/feedback/error-state";

type DashboardGroupErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function DashboardGroupError({ error, reset }: DashboardGroupErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorState onRetry={reset} />;
}
