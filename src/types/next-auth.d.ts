import type { DefaultSession } from "next-auth";
import type { RoleName } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      roles: RoleName[];
      placementCompleted: boolean;
      currentLevelId: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    roles?: RoleName[];
    placementCompleted?: boolean;
    currentLevelId?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    roles?: RoleName[];
    placementCompleted?: boolean;
    currentLevelId?: string | null;
  }
}
