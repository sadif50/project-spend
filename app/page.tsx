import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  FolderKanban,
  Globe,
  Repeat,
  Tags,
  TrendingUp,
  WalletCards,
  Zap,
} from "lucide-react";

import { MarketingFooter } from "@/components/layout/marketing-footer";
import { MarketingNav } from "@/components/layout/marketing-nav";
import { FadeIn } from "@/components/ui/fade-in";

export const metadata: Metadata = {
  title: {
    absolute: "ProjectSpend — Workspace-native Expense Tracking",
  },
  description:
    "Track income and expenses, control budgets, automate recurring entries, and export decision-ready reports — all from one professional dashboard.",
  openGraph: {
    url: "/",
    title: "ProjectSpend — Workspace-native Expense Tracking",
    description:
      "Track income and expenses, control budgets, automate recurring entries, and export decision-ready reports.",
  },
  alternates: { canonical: "/" },
};

// ─── Dashboard Mockup ─────────────────────────────────────────────────────────

function DashboardMockup() {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] shadow-[0_24px_64px_rgb(0_0_0/0.12)] dark:shadow-[0_24px_64px_rgb(0_0_0/0.48)]">
      {/* Title bar */}
      <div className="flex items-center gap-2 border-b border-[rgb(var(--border))] px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-red-400" />
        <span className="h-3 w-3 rounded-full bg-yellow-400" />
        <span className="h-3 w-3 rounded-full bg-green-400" />
        <span className="ml-3 text-xs text-muted">projectspend.app/dashboard</span>
      </div>

      <div className="p-4">
        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: "Total Spent", value: "৳ 48,230", sub: "+12% this month", color: "var(--chart-expense)" },
            { label: "Total Income", value: "৳ 92,000", sub: "Salary + freelance", color: "var(--chart-income)" },
            { label: "Budget Left", value: "৳ 18,970", sub: "3 budgets active", color: "var(--success)" },
            { label: "Projects", value: "6 active", sub: "2 over budget", color: "var(--warning)" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface-2))] p-3">
              <p className="text-[10px] font-medium text-muted">{s.label}</p>
              <p className="mt-1 text-sm font-semibold text-foreground">{s.value}</p>
              <p className="mt-0.5 text-[10px]" style={{ color: `rgb(${s.color})` }}>{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Chart + transactions */}
        <div className="mt-3 grid gap-3 sm:grid-cols-5">
          {/* Mini bar chart */}
          <div className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface-2))] p-3 sm:col-span-3">
            <p className="mb-3 text-[10px] font-semibold text-muted">Monthly Spend Trend</p>
            <div className="flex items-end gap-1 h-16">
              {[40, 65, 55, 80, 45, 90, 70, 85, 60, 75, 50, 95].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-sm opacity-80"
                  style={{
                    height: `${h}%`,
                    background: i === 11 ? `rgb(var(--chart-income))` : `rgb(var(--chart-expense))`,
                  }}
                />
              ))}
            </div>
            <div className="mt-1.5 flex justify-between text-[9px] text-muted">
              <span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span>
            </div>
          </div>

          {/* Mini transactions */}
          <div className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface-2))] p-3 sm:col-span-2">
            <p className="mb-2 text-[10px] font-semibold text-muted">Recent</p>
            <ul className="space-y-1.5">
              {[
                { t: "Groceries", a: "-৳ 1,230" },
                { t: "House Rent", a: "-৳ 7,700" },
                { t: "Salary", a: "+৳ 65,000", income: true },
                { t: "Medicine", a: "-৳ 390" },
              ].map((tx) => (
                <li key={tx.t} className="flex items-center justify-between">
                  <span className="text-[10px] text-foreground">{tx.t}</span>
                  <span
                    className="text-[10px] font-medium tabular-nums"
                    style={{ color: tx.income ? `rgb(var(--success))` : `rgb(var(--chart-expense))` }}
                  >
                    {tx.a}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page Sections ────────────────────────────────────────────────────────────

const features = [
  {
    icon: FolderKanban,
    title: "Project-level tracking",
    desc: "Assign expenses to projects and measure actual vs budgeted spend per initiative.",
  },
  {
    icon: Tags,
    title: "Category taxonomy",
    desc: "Define custom categories with monthly limits and get alerts before you overspend.",
  },
  {
    icon: WalletCards,
    title: "Budget controls",
    desc: "Set MONTHLY, QUARTERLY or YEARLY budgets scoped to categories or projects.",
  },
  {
    icon: Repeat,
    title: "Recurring automation",
    desc: "Schedule weekly, monthly, or yearly expenses. A worker generates them automatically.",
  },
  {
    icon: BarChart3,
    title: "Analytics & reports",
    desc: "Trend charts, category breakdowns, and one-click CSV/PDF export for close workflows.",
  },
  {
    icon: Globe,
    title: "Multi-workspace",
    desc: "Keep personal, team, and client ledgers completely isolated under one account.",
  },
];

const steps = [
  { n: "01", title: "Create your workspace", desc: "Sign up in seconds. Your first personal workspace is ready instantly." },
  { n: "02", title: "Add categories & projects", desc: "Structure your finances around how you actually work — by project, team, or area." },
  { n: "03", title: "Track and export", desc: "Log expenses, watch budgets, and export audit-ready reports whenever you need them." },
];

const plans = [
  {
    name: "Starter",
    price: "$0",
    cadence: "forever",
    note: "For individuals",
    items: ["1 workspace", "Up to 3 projects", "CSV/PDF reports", "Recurring automation"],
    cta: "Get started",
    highlight: false,
  },
  {
    name: "Growth",
    price: "$19",
    cadence: "/month",
    note: "For small teams",
    items: ["10 workspaces", "Unlimited projects", "Advanced analytics", "Priority support"],
    cta: "Start free trial",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    cadence: "",
    note: "For organizations",
    items: ["Unlimited workspaces", "SAML / SSO", "Custom data retention", "Dedicated success channel"],
    cta: "Contact us",
    highlight: false,
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <>
      <MarketingNav />

      <main>
        {/* ── Hero ── */}
        <section className="relative overflow-hidden">
          {/* Background glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-32 h-[640px] opacity-60 dark:opacity-40"
            style={{
              background:
                "radial-gradient(ellipse 70% 55% at 50% 0%, rgb(var(--primary)/0.22), transparent)",
            }}
          />

          <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-20 lg:pt-28">
            <div className="flex flex-col items-center text-center">
              {/* Badge */}
              <FadeIn>
              <span className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--primary)/0.3)] bg-[rgb(var(--primary)/0.08)] px-3 py-1 text-xs font-semibold text-[rgb(var(--primary))]">
                <Zap className="h-3 w-3" />
                Workspace-native expense tracking
              </span>
              </FadeIn>

              <FadeIn delay={0.1}>
              <h1 className="max-w-4xl font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.15]">
                Financial clarity for{" "}
                <span
                  className="whitespace-nowrap"
                  style={{
                    backgroundImage: "linear-gradient(135deg, rgb(var(--primary)), rgb(var(--focus)))",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  every project
                </span>{" "}
                and every team.
              </h1>
              </FadeIn>

              <FadeIn delay={0.2}>
              <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
                Track income and expenses, control budgets, automate recurring entries, and export decision-ready reports — all from one professional dashboard.
              </p>
              </FadeIn>

              <FadeIn delay={0.3}>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/sign-up"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[rgb(var(--primary))] px-6 text-sm font-semibold text-[rgb(var(--primary-foreground))] shadow-[0_4px_16px_rgb(var(--primary)/0.35)] transition-all hover:opacity-90 hover:-translate-y-px"
                >
                  Start for free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/features"
                  className="inline-flex h-11 items-center rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-6 text-sm font-semibold text-foreground transition-colors hover:bg-[rgb(var(--surface-2))]"
                >
                  See features
                </Link>
              </div>

              <p className="mt-4 text-xs text-muted">No credit card required · Cancel anytime</p>
              </FadeIn>
            </div>

            {/* Dashboard mockup */}
            <FadeIn delay={0.45} className="mx-auto mt-14 max-w-4xl">
              <DashboardMockup />
            </FadeIn>
          </div>
        </section>

        {/* ── Stats strip ── */}
        <section className="border-y border-[rgb(var(--border))] bg-[rgb(var(--surface))]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-[rgb(var(--border))] px-6 py-10 lg:grid-cols-4">
            {[
              { value: "500+", label: "Finance teams onboarded" },
              { value: "50k+", label: "Expenses tracked" },
              { value: "12+", label: "Currency formats" },
              { value: "99.9%", label: "Uptime SLA" },
            ].map((s, i) => (
              <FadeIn key={s.label} delay={i * 0.1} className="px-6 text-center first:pl-0 last:pr-0">
                <p className="font-display text-3xl font-semibold text-foreground">{s.value}</p>
                <p className="mt-1 text-sm text-muted">{s.label}</p>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* ── Features ── */}
        <section className="mx-auto max-w-7xl px-6 py-20">
          <FadeIn>
          <header className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[rgb(var(--primary))]">Platform Features</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Everything your team needs to manage spend
            </h2>
            <p className="mt-3 text-base text-muted">
              Built with production-grade architecture — workspace isolation, smart caching, and audit-ready exports from day one.
            </p>
          </header>
          </FadeIn>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, desc }, i) => (
              <FadeIn key={title} delay={i * 0.08}
                className="group rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] p-6 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-elevated)]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[rgb(var(--primary)/0.1)] text-[rgb(var(--primary))]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-foreground">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">{desc}</p>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* ── How it works ── */}
        <section className="border-y border-[rgb(var(--border))] bg-[rgb(var(--surface))]">
          <div className="mx-auto max-w-7xl px-6 py-20">
            <FadeIn>
            <header className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[rgb(var(--primary))]">How it works</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Up and running in minutes
              </h2>
            </header>
            </FadeIn>

            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              {steps.map((step, i) => (
                <FadeIn key={step.n} delay={i * 0.12} className="relative">
                  {i < steps.length - 1 && (
                    <div
                      aria-hidden
                      className="absolute left-[calc(100%+1rem)] top-5 hidden h-px w-8 bg-[rgb(var(--border))] sm:block"
                    />
                  )}
                  <span className="font-display text-5xl font-semibold text-[rgb(var(--primary)/0.18)]">{step.n}</span>
                  <h3 className="mt-2 text-base font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted">{step.desc}</p>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── Pricing ── */}
        <section className="mx-auto max-w-7xl px-6 py-20">
          <FadeIn>
          <header className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[rgb(var(--primary))]">Pricing</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Plans that scale with your operation
            </h2>
            <p className="mt-3 text-base text-muted">Start free. Upgrade when your team and workflow grows.</p>
          </header>
          </FadeIn>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {plans.map((plan, i) => (
              <FadeIn
                key={plan.name}
                delay={i * 0.1}
                className={`relative flex flex-col rounded-2xl border p-8 shadow-[var(--shadow-card)] ${
                  plan.highlight
                    ? "border-[rgb(var(--primary)/0.5)] bg-[rgb(var(--primary)/0.04)]"
                    : "border-[rgb(var(--border))] bg-[rgb(var(--surface))]"
                }`}
              >
                {plan.highlight && (
                  <span className="absolute -top-3 left-6 rounded-full bg-[rgb(var(--primary))] px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[rgb(var(--primary-foreground))]">
                    Most popular
                  </span>
                )}
                <p className="text-sm font-semibold text-[rgb(var(--primary))]">{plan.name}</p>
                <p className="mt-3 font-display text-4xl font-semibold text-foreground">
                  {plan.price}
                  {plan.cadence && <span className="ml-1 text-base font-normal text-muted">{plan.cadence}</span>}
                </p>
                <p className="mt-1 text-sm text-muted">{plan.note}</p>

                <ul className="mt-6 flex-1 space-y-3">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(var(--success))]" />
                      {item}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/sign-up"
                  className={`mt-8 inline-flex h-10 w-full items-center justify-center rounded-xl text-sm font-semibold transition-all ${
                    plan.highlight
                      ? "bg-[rgb(var(--primary))] text-[rgb(var(--primary-foreground))] shadow-[0_4px_16px_rgb(var(--primary)/0.3)] hover:opacity-90"
                      : "border border-[rgb(var(--border))] text-foreground hover:bg-[rgb(var(--surface-2))]"
                  }`}
                >
                  {plan.cta}
                </Link>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <section
          className="relative overflow-hidden border-t border-[rgb(var(--border))]"
          style={{
            background:
              "linear-gradient(135deg, rgb(var(--primary)/0.08) 0%, rgb(var(--bg)) 60%)",
          }}
        >
          <div className="mx-auto max-w-7xl px-6 py-20 text-center">
            <FadeIn>
            <TrendingUp className="mx-auto mb-5 h-10 w-10 text-[rgb(var(--primary))]" />
            <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Ready to take control of your finances?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-muted">
              Join hundreds of teams who trust ProjectSpend to track, report, and control their spend operations.
            </p>
            </FadeIn>
            <FadeIn delay={0.15}>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/sign-up"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[rgb(var(--primary))] px-8 text-sm font-semibold text-[rgb(var(--primary-foreground))] shadow-[0_4px_20px_rgb(var(--primary)/0.4)] transition-all hover:opacity-90 hover:-translate-y-px"
              >
                Create free account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex h-11 items-center rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-8 text-sm font-semibold text-foreground transition-colors hover:bg-[rgb(var(--surface-2))]"
              >
                View pricing
              </Link>
            </div>
            </FadeIn>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </>
  );
}

