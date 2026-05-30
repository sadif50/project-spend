import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create your free ProjectSpend account and have your first workspace running in minutes.",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-10">
      <div className="rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--surface)/0.94)] p-8 shadow-[var(--shadow-elevated)] backdrop-blur">
        <div className="mb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[rgb(var(--primary))]">Project Spend</p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Create your account</h1>
          <p className="text-sm text-muted">Start your workspace in minutes and track both personal and business spending.</p>
        </div>

        <Suspense fallback={<p className="text-sm text-muted">Loading sign-up form...</p>}>
          <SignUpForm />
        </Suspense>

        <div className="mt-6 border-t border-[rgb(var(--border))] pt-4 text-center text-xs text-muted">
          By continuing, you agree to our <Link href="/features" className="underline">Terms</Link> and <Link href="/pricing" className="underline">Pricing</Link> policy.
        </div>
      </div>
    </main>
  );
}
