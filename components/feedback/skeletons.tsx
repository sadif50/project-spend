import { Card } from "@/components/ui/card";

export function DashboardSkeleton() {
  return (
    <main className="space-y-6">
      <div className="space-y-2">
        <div className="h-4 w-36 animate-pulse rounded bg-[rgb(var(--surface-2))]" />
        <div className="h-9 w-80 animate-pulse rounded bg-[rgb(var(--surface-2))]" />
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <div className="h-4 w-28 animate-pulse rounded bg-[rgb(var(--surface-2))]" />
            <div className="mt-3 h-8 w-24 animate-pulse rounded bg-[rgb(var(--surface-2))]" />
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="h-72 animate-pulse rounded-xl bg-[rgb(var(--surface-2))]" />
        </Card>
        <Card>
          <div className="h-72 animate-pulse rounded-xl bg-[rgb(var(--surface-2))]" />
        </Card>
      </section>
    </main>
  );
}

export function TableSkeleton({ rows = 8, columns = 6 }: { rows?: number; columns?: number }) {
  return (
    <Card>
      <div className="overflow-x-auto">
        <table className="w-full min-w-190 border-collapse">
          <thead>
            <tr>
              {Array.from({ length: columns }).map((_, index) => (
                <th key={index} className="py-3 pr-4">
                  <div className="h-3 w-20 animate-pulse rounded bg-[rgb(var(--surface-2))]" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <tr key={rowIndex} className="border-t border-[rgb(var(--border))]">
                {Array.from({ length: columns }).map((_, cellIndex) => (
                  <td key={cellIndex} className="py-3 pr-4">
                    <div className="h-3 w-full max-w-28 animate-pulse rounded bg-[rgb(var(--surface-2))]" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
