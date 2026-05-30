import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, HelpCircle, Zap } from "lucide-react";

import { MarketingFooter } from "@/components/layout/marketing-footer";
import { MarketingNav } from "@/components/layout/marketing-nav";
import { FadeIn } from "@/components/ui/fade-in";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "ProjectSpend is free to start. Compare Starter, Growth, and Enterprise plans and choose the right fit for your team.",
  keywords: [
    "ProjectSpend pricing",
    "expense tracker free plan",
    "budget management pricing",
    "finance dashboard plans",
  ],
  openGraph: {
    url: "/pricing",
    title: "Pricing | ProjectSpend",
    description:
      "Free to start. Compare Starter, Growth, and Enterprise plans for your team.",
  },
  alternates: { canonical: "/pricing" },
};

const plans = [
  {
    name: "Starter",
    price: "$0",
    cadence: "forever",
    note: "For individuals and freelancers getting started.",
    highlight: false,
    items: [
      "1 workspace",
      "Up to 3 projects",
      "Unlimited categories",
      "CSV & PDF exports",
      "Recurring automation",
      "Community support",
    ],
    cta: "Get started free",
    href: "/sign-up",
  },
  {
    name: "Growth",
    price: "$19",
    cadence: "/month",
    note: "For small finance teams running multiple workstreams.",
    highlight: true,
    items: [
      "10 workspaces",
      "Unlimited projects",
      "Advanced analytics",
      "Budget alert emails",
      "API access",
      "Priority support",
    ],
    cta: "Start free trial",
    href: "/sign-up",
  },
  {
    name: "Enterprise",
    price: "Custom",
    cadence: "",
    note: "For organizations with compliance and governance needs.",
    highlight: false,
    items: [
      "Unlimited workspaces",
      "SAML / SSO",
      "Custom data retention",
      "Audit log export",
      "SLA guarantee",
      "Dedicated success channel",
    ],
    cta: "Contact sales",
    href: "/sign-up",
  },
];

const faqs = [
  { q: "Is the free plan really free?", a: "Yes — no credit card required. The Starter plan is permanently free with no expiry." },
  { q: "Can I upgrade or downgrade at any time?", a: "Yes. You can change your plan from the settings page at any point; billing is prorated." },
  { q: "What counts as a workspace?", a: "A workspace is an isolated financial ledger — typically one per company, team, or personal use." },
  { q: "Do you offer annual billing?", a: "Yes. Annual billing is available at a 20% discount. Contact us to switch." },
];

export default function PricingPage() {
  return (
    <>
      <MarketingNav />
      <main className="mx-auto w-full max-w-7xl px-6 py-16">
      <FadeIn>
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[rgb(var(--primary))]">Pricing</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Plans that scale with your operation
        </h1>
        <p className="mt-4 text-base leading-7 text-muted">
          Start free, then upgrade as your team and complexity grows. Every plan includes all core features.
        </p>
      </header>
      </FadeIn>

      {/* Plans */}
      <section className="mt-12 grid gap-5 lg:grid-cols-3">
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
              <span className="absolute -top-3.5 left-6 inline-flex items-center gap-1.5 rounded-full bg-[rgb(var(--primary))] px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[rgb(var(--primary-foreground))]">
                <Zap className="h-3 w-3" /> Most popular
              </span>
            )}

            <p className="text-sm font-semibold text-[rgb(var(--primary))]">{plan.name}</p>
            <div className="mt-3 flex items-end gap-1">
              <span className="font-display text-4xl font-semibold text-foreground">{plan.price}</span>
              {plan.cadence && <span className="mb-1 text-sm text-muted">{plan.cadence}</span>}
            </div>
            <p className="mt-1.5 text-sm text-muted">{plan.note}</p>

            <ul className="mt-7 flex-1 space-y-3">
              {plan.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(var(--success))]" />
                  {item}
                </li>
              ))}
            </ul>

            <Link
              href={plan.href}
              className={`mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all ${
                plan.highlight
                  ? "bg-[rgb(var(--primary))] text-[rgb(var(--primary-foreground))] shadow-[0_4px_16px_rgb(var(--primary)/0.3)] hover:opacity-90"
                  : "border border-[rgb(var(--border))] text-foreground hover:bg-[rgb(var(--surface-2))]"
              }`}
            >
              {plan.cta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeIn>
        ))}
      </section>

      {/* FAQ */}
      <section className="mt-20">
        <FadeIn>
        <h2 className="font-display text-2xl font-semibold text-foreground">Frequently asked questions</h2>
        </FadeIn>
        <dl className="mt-8 grid gap-5 sm:grid-cols-2">
          {faqs.map(({ q, a }, i) => (
            <FadeIn key={q} delay={i * 0.08} className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] p-6">
              <dt className="flex items-start gap-2 text-sm font-semibold text-foreground">
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(var(--primary))]" />
                {q}
              </dt>
              <dd className="mt-2 pl-6 text-sm leading-6 text-muted">{a}</dd>
            </FadeIn>
          ))}
        </dl>
      </section>

      {/* Bottom CTA */}
      <FadeIn className="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--surface))] px-8 py-8">
        <div>
          <h2 className="font-display text-xl font-semibold text-foreground">Still have questions?</h2>
          <p className="mt-1 text-sm text-muted">Compare all features or start free — no card required.</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/sign-up"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[rgb(var(--primary))] px-6 text-sm font-semibold text-[rgb(var(--primary-foreground))] transition-all hover:opacity-90"
          >
            Start free
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/features"
            className="inline-flex h-10 items-center rounded-xl border border-[rgb(var(--border))] px-6 text-sm font-semibold text-foreground transition-colors hover:bg-[rgb(var(--surface-2))]"
          >
            See all features
          </Link>
        </div>
      </FadeIn>
      </main>
      <MarketingFooter />
    </>
  );
}
