import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import type { RoleName } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators/auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Credentials({
      name: "Email & Kata Sandi",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Kata Sandi", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          return null;
        }

        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({
          where: { email },
          include: {
            roles: { include: { role: true } },
            profile: true,
          },
        });

        if (!user || !user.passwordHash || user.status !== "ACTIVE") {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        const roles: RoleName[] = user.roles.map((r) => r.role.name);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          roles: roles.length > 0 ? roles : ["USER"],
          placementCompleted: user.profile?.placementCompleted ?? false,
          currentLevelId: user.profile?.currentLevelId ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.roles = user.roles ?? ["USER"];
        token.placementCompleted = user.placementCompleted ?? false;
        token.currentLevelId = user.currentLevelId ?? null;
      }

      if (trigger === "update" && session) {
        if (typeof session.placementCompleted === "boolean") {
          token.placementCompleted = session.placementCompleted;
        }
        if (session.currentLevelId !== undefined) {
          token.currentLevelId = session.currentLevelId;
        }
        if (session.name) {
          token.name = session.name;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id;
        session.user.roles = (token.roles as RoleName[]) ?? ["USER"];
        session.user.placementCompleted = Boolean(token.placementCompleted);
        session.user.currentLevelId = (token.currentLevelId as string | null) ?? null;
      }
      return session;
    },
  },
});
