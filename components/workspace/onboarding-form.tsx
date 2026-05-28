"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  createWorkspaceOnboardingAction,
  type WorkspaceOnboardingState,
} from "@/modules/workspaces/server/actions";

const initialState: WorkspaceOnboardingState = {};

export function WorkspaceOnboardingForm() {
  const [state, formAction, isPending] = useActionState(createWorkspaceOnboardingAction, initialState);

  return (
    <Card className="mx-auto w-full max-w-2xl p-8">
      <h1 className="font-display text-3xl font-semibold text-zinc-900 dark:text-zinc-100">Create your workspace</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
        Start with sensible defaults, then customize categories, budgets, and projects as you grow.
      </p>

      <form action={formAction} className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <label htmlFor="name" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Workspace name
          </label>
          <Input id="name" name="name" placeholder="Acme Studio" required minLength={2} maxLength={100} />
          {state.fieldErrors?.name ? <p className="text-sm text-rose-500">{state.fieldErrors.name[0]}</p> : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="kind" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Workspace type
          </label>
          <select
            id="kind"
            name="kind"
            defaultValue="business"
            className="h-11 w-full rounded-xl border border-zinc-900/10 bg-white px-3 text-sm text-zinc-900 shadow-sm outline-none focus:border-sky-400 dark:border-zinc-100/10 dark:bg-zinc-950 dark:text-zinc-100"
          >
            <option value="personal">Personal</option>
            <option value="freelance">Freelance</option>
            <option value="business">Business</option>
          </select>
          {state.fieldErrors?.kind ? <p className="text-sm text-rose-500">{state.fieldErrors.kind[0]}</p> : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="currency" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Base currency
          </label>
          <Input id="currency" name="currency" defaultValue="USD" placeholder="USD" maxLength={3} required />
          {state.fieldErrors?.currency ? <p className="text-sm text-rose-500">{state.fieldErrors.currency[0]}</p> : null}
        </div>

        <div className="space-y-2 md:col-span-2">
          <label htmlFor="timezone" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Timezone
          </label>
          <Input id="timezone" name="timezone" defaultValue="UTC" placeholder="America/New_York" required />
          {state.fieldErrors?.timezone ? <p className="text-sm text-rose-500">{state.fieldErrors.timezone[0]}</p> : null}
        </div>

        {state.error ? <p className="text-sm text-rose-500 md:col-span-2">{state.error}</p> : null}

        <div className="md:col-span-2">
          <Button type="submit" disabled={isPending} className="w-full md:w-auto">
            {isPending ? "Creating workspace..." : "Create workspace"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
