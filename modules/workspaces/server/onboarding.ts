import { prisma } from "@/database/prisma";
import { slugify } from "@/lib/slugify";
import { workspaceOnboardingSchema, type WorkspaceOnboardingInput } from "@/modules/workspaces/schemas/onboarding.schema";
import { seedWorkspaceDefaults } from "@/modules/workspaces/server/defaults";

export async function createWorkspaceWithDefaults(userId: string, rawInput: WorkspaceOnboardingInput) {
  const input = workspaceOnboardingSchema.parse(rawInput);

  const baseSlug = slugify(input.name) || `workspace-${Date.now()}`;
  const slug = await generateUniqueWorkspaceSlug(baseSlug);

  const workspace = await prisma.$transaction(async (tx) => {
    const createdWorkspace = await tx.workspace.create({
      data: {
        name: input.name,
        slug,
        kind: input.kind,
        currency: input.currency,
        timezone: input.timezone,
        ownerId: userId,
      },
    });

    await tx.workspaceMember.create({
      data: {
        workspaceId: createdWorkspace.id,
        userId,
        role: "OWNER",
        acceptedAt: new Date(),
      },
    });

    await seedWorkspaceDefaults(tx, { workspaceId: createdWorkspace.id });

    await tx.user.update({
      where: { id: userId },
      data: { defaultWorkspaceId: createdWorkspace.id },
    });

    return createdWorkspace;
  });

  return workspace;
}

async function generateUniqueWorkspaceSlug(baseSlug: string) {
  let candidate = baseSlug;
  let index = 0;

  while (true) {
    const existing = await prisma.workspace.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });

    if (!existing) {
      return candidate;
    }

    index += 1;
    candidate = `${baseSlug}-${index}`;
  }
}
