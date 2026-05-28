import { redirect } from "next/navigation";

import { WorkspaceOnboardingForm } from "@/components/workspace/onboarding-form";
import { resolveWorkspaceIdForUser } from "@/modules/workspaces/server/context";
import { auth } from "@/server/auth";

export default async function OnboardingPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const workspaceId = await resolveWorkspaceIdForUser(session.user.id, session.user.defaultWorkspaceId);
  if (workspaceId) {
    redirect(`/expenses?workspaceId=${workspaceId}`);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center px-6 py-10">
      <WorkspaceOnboardingForm />
    </main>
  );
}
