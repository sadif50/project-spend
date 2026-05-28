import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

type ChartCardProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function ChartCard({ title, description, actions, children, className }: ChartCardProps) {
  return (
    <Card className={className}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[rgb(var(--text))]">{title}</h2>
          {description ? <p className="text-sm text-[rgb(var(--text-muted))]">{description}</p> : null}
        </div>
        {actions ? <div>{actions}</div> : null}
      </div>
      {children}
    </Card>
  );
}
