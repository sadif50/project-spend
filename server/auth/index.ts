import { getServerSession } from "next-auth";

import { authOptions } from "@/server/auth/options";

export function auth() {
  return getServerSession(authOptions);
}

export async function requireSession() {
  const session = await auth();

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  return session;
}
