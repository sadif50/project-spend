import Link from "next/link";

import { Card } from "@/components/ui/card";

const plans = [
  {
    name: "Starter",
    price: "$19",
    cadence: "/month",
    notes: "For individuals and freelancers",
    items: ["1 workspace", "Up to 5 projects", "CSV/PDF reports", "Recurring automation"],
  },
  {
    name: "Growth",
    price: "$79",
    cadence: "/month",
    notes: "For small finance teams",
    items: ["10 workspaces", "Unlimited projects", "Advanced analytics", "Priority support"],
  },
  {
    name: "Enterprise",
    price: "Custom",
    cadence: "",
    notes: "For organizations with compliance requirements",
    items: ["Unlimited workspaces", "SAML/SSO", "Custom retention controls", "Dedicated success channel"],
  },
];

export default function PricingPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[rgb(var(--primary))]">Pricing</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground">Plans that scale with your spend workflows</h1>
        <p className="mt-4 text-base text-muted">Start quickly, then add governance and advanced controls as your operation grows.</p>
      </header>

      <section className="mt-10 grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.name} className="flex h-full flex-col">
            <p className="text-sm font-semibold text-[rgb(var(--primary))]">{plan.name}</p>
            <p className="mt-2 text-3xl font-semibold text-foreground">
              {plan.price}
              <span className="text-sm font-medium text-muted">{plan.cadence}</span>
            </p>
            <p className="mt-2 text-sm text-muted">{plan.notes}</p>
            <ul className="mt-4 space-y-2 text-sm text-foreground">
              {plan.items.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </Card>
        ))}
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/sign-up"
          className="inline-flex h-11 items-center rounded-xl bg-[rgb(var(--primary))] px-6 text-sm font-medium text-[rgb(var(--primary-foreground))]"
        >
          Start now
        </Link>
        <Link
          href="/features"
          className="inline-flex h-11 items-center rounded-xl border border-[rgb(var(--border))] px-6 text-sm font-medium text-foreground"
        >
          Compare features
        </Link>
      </div>
    </main>
  );
}
