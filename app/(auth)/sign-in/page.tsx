import { Suspense } from "react";

import { SignInForm } from "@/components/auth/sign-in-form";

export default function SignInPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-10">
      <div className="rounded-3xl border border-zinc-900/10 bg-white/85 p-8 shadow-xl backdrop-blur dark:border-zinc-100/10 dark:bg-zinc-950/75">
        <div className="mb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-600">Project Spend</p>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">Welcome back</h1>
          <p className="text-sm text-zinc-500">Sign in to your workspace and continue managing expenses.</p>
        </div>
        <Suspense fallback={<p className="text-sm text-zinc-500">Loading sign-in form...</p>}>
          <SignInForm />
        </Suspense>
      </div>
    </main>
  );
}
