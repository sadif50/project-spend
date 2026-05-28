import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      defaultWorkspaceId?: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    defaultWorkspaceId?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    defaultWorkspaceId?: string | null;
  }
}
