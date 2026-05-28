import Link from "next/link";

import { Card } from "@/components/ui/card";

const features = [
  {
    title: "Multi-workspace architecture",
    description: "Separate personal, team, and client ledgers while keeping one secure account.",
  },
  {
    title: "Project and category controls",
    description: "Track financial health by initiative with flexible taxonomy and budget policies.",
  },
  {
    title: "Recurring automation",
    description: "Generate repeated expenses and run worker-backed routines with workspace-safe invalidation.",
  },
  {
    title: "Operational reporting",
    description: "Export CSV or PDF snapshots for accountants, stakeholders, and monthly close workflows.",
  },
];

export default function FeaturesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[rgb(var(--primary))]">Platform Features</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground">Everything you need to run spend operations</h1>
        <p className="mt-4 text-base text-muted">
          Project Spend combines polished UX with production-grade domain modeling, caching, and reporting APIs so teams can manage spend with confidence.
        </p>
      </header>

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        {features.map((feature) => (
          <Card key={feature.title}>
            <h2 className="text-xl font-semibold text-foreground">{feature.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{feature.description}</p>
          </Card>
        ))}
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/sign-up"
          className="inline-flex h-11 items-center rounded-xl bg-[rgb(var(--primary))] px-6 text-sm font-medium text-[rgb(var(--primary-foreground))]"
        >
          Create account
        </Link>
        <Link
          href="/pricing"
          className="inline-flex h-11 items-center rounded-xl border border-[rgb(var(--border))] px-6 text-sm font-medium text-foreground"
        >
          See pricing
        </Link>
      </div>
    </main>
  );
}
