import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      const email = user.email?.trim().toLowerCase();
      const githubLogin =
        account?.provider === "github"
          ? ((profile as { login?: string } | undefined)?.login?.trim() ?? null)
          : null;

      // Require verified email for Google OAuth
      if (account?.provider === "google") {
        const emailVerified = (profile as { email_verified?: boolean } | undefined)?.email_verified;
        if (!emailVerified || !email) {
          return false;
        }
      }

      if (!email && !githubLogin) {
        return false;
      }

      const admin = await prisma.adminUser.findFirst({
        where: {
          active: true,
          OR: [
            ...(email ? [{ email }] : []),
            ...(githubLogin ? [{ githubUsername: githubLogin }] : []),
          ],
        },
      });

      if (!admin) {
        try {
          await prisma.securityEvent.create({
            data: {
              type: "AUTH_DENIED",
              severity: "HIGH",
              ipHash: "oauth-callback",
              ipMasked: "OAuth",
              path: "/admin/login",
              details: `Unauthorized admin sign-in attempt (${account?.provider ?? "unknown"}: ${email ?? githubLogin ?? "no-identity"})`,
            },
          });
        } catch {
          // Do not block auth response if audit log fails
        }
        return false;
      }

      return true;
    },
    async jwt({ token, user, account, profile }) {
      if (user?.email) {
        token.email = user.email.toLowerCase();
      }
      if (account?.provider === "github") {
        const login = (profile as { login?: string } | undefined)?.login;
        if (login) token.githubUsername = login;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.email) {
        session.user.email = token.email as string;
      }
      return session;
    },
  },
});
