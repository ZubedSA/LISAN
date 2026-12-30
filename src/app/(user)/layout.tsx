import React from "react";
import { requireAuth } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { UserShellClient } from "@/components/layout/user-shell-client";

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAuth();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      profile: {
        select: {
          displayName: true,
          currentLevel: {
            select: {
              nameLatin: true,
              nameArabic: true,
            },
          },
        },
      },
    },
  });

  const isAdmin = session.user.roles?.includes("ADMIN") ?? false;
  const levelLabel = user?.profile?.currentLevel
    ? `${user.profile.currentLevel.nameLatin} (${user.profile.currentLevel.nameArabic})`
    : "Belum Placement Test";

  return (
    <UserShellClient
      userName={user?.profile?.displayName || user?.name || session.user.email}
      levelLabel={levelLabel}
      isAdmin={isAdmin}
    >
      {children}
    </UserShellClient>
  );
}
