import Link from "next/link";

import { Card } from "@/components/ui/card";

export default function Home() {
  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-128 bg-[radial-gradient(circle_at_15%_20%,rgba(14,165,233,0.22),transparent_50%),radial-gradient(circle_at_85%_10%,rgba(16,185,129,0.18),transparent_45%),linear-gradient(to_bottom,rgba(255,255,255,0.95),transparent_75%)] dark:bg-[radial-gradient(circle_at_20%_10%,rgba(56,189,248,0.2),transparent_45%),radial-gradient(circle_at_80%_0%,rgba(16,185,129,0.2),transparent_40%),linear-gradient(to_bottom,rgba(9,9,11,0.95),transparent_80%)]" />

      <section className="relative mx-auto flex min-h-[78vh] w-full max-w-7xl flex-col justify-center px-6 py-16">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-sky-600">Expense Tracking SaaS</p>
        <h1 className="max-w-4xl font-display text-4xl font-semibold tracking-tight text-zinc-950 sm:text-6xl dark:text-zinc-100">
          A modern finance operating system for personal and project spending.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-300">
          Track income and expenses, organize by workspace and project, control budgets, and unlock decision-ready analytics from one professional dashboard.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/sign-up"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-sky-600 px-6 text-sm font-medium text-white transition-colors hover:bg-sky-500"
          >
            Start Free
          </Link>
          <Link
            href="/sign-in"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-zinc-900/5 px-6 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-900/10 dark:bg-zinc-100/10 dark:text-zinc-100 dark:hover:bg-zinc-100/20"
          >
            Sign In
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-zinc-900/15 px-6 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-900/5 dark:border-zinc-100/20 dark:text-zinc-100 dark:hover:bg-zinc-100/10"
          >
            View Dashboard
          </Link>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            "Workspace-centric financial architecture",
            "Project budgets and spend visibility",
            "Recurring expense automation strategy",
            "Analytics and export-ready reporting",
          ].map((item) => (
            <Card key={item} className="border-zinc-900/10 bg-white/65 dark:border-zinc-100/10 dark:bg-zinc-950/40">
              <p className="text-sm text-zinc-700 dark:text-zinc-300">{item}</p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
