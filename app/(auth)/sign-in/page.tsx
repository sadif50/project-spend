import type { Metadata } from "next";
import { Suspense } from "react";

import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your ProjectSpend workspace.",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-10">
      <div className="rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--surface)/0.94)] p-8 shadow-[var(--shadow-elevated)] backdrop-blur">
        <div className="mb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[rgb(var(--primary))]">Project Spend</p>
          <h1 className="text-2xl font-semibold tracking-tight text-[rgb(var(--text))]">Welcome back</h1>
          <p className="text-sm text-[rgb(var(--text-muted))]">Sign in to your workspace and continue managing expenses.</p>
        </div>
        <Suspense fallback={<p className="text-sm text-[rgb(var(--text-muted))]">Loading sign-in form...</p>}>
          <SignInForm />
        </Suspense>
      </div>
    </main>
  );
}
