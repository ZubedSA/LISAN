import { redirect } from "next/navigation";
import type { RoleName } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getCurrentSession() {
  return auth();
}

export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return session;
}

export async function requireApiAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Autentikasi diperlukan.", status: 401 as const, session: null };
  }
  return { error: null, status: 200 as const, session };
}

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  const roles = session.user.roles ?? [];
  if (!roles.includes("ADMIN")) {
    redirect("/dashboard");
  }
  return session;
}

export async function requireApiAdmin() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Autentikasi diperlukan.", status: 401 as const, session: null };
  }
  const roles: RoleName[] = session.user.roles ?? [];
  if (!roles.includes("ADMIN")) {
    return { error: "Akses ditolak. Memerlukan peran Admin.", status: 403 as const, session: null };
  }

  // Re-verify active status & role in DB for sensitive admin operations
  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { roles: { include: { role: true } } },
  });

  if (!dbUser || dbUser.status !== "ACTIVE" || !dbUser.roles.some((r) => r.role.name === "ADMIN")) {
    return { error: "Akses ditolak.", status: 403 as const, session: null };
  }

  return { error: null, status: 200 as const, session };
}
