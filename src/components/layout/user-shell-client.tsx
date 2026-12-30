"use client";

import React from "react";
import { signOut } from "next-auth/react";
import { AppShell } from "@/components/layout/app-shell";

interface UserShellClientProps {
  children: React.ReactNode;
  userName?: string | null;
  levelLabel?: string | null;
  isAdmin?: boolean;
}

export function UserShellClient({
  children,
  userName,
  levelLabel,
  isAdmin,
}: UserShellClientProps) {
  return (
    <AppShell
      userName={userName}
      levelLabel={levelLabel}
      isAdmin={isAdmin}
      onSignOut={() => signOut({ callbackUrl: "/login" })}
    >
      {children}
    </AppShell>
  );
}
