import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * Verifies both a valid Auth.js session and an active `AdminUser` record in PostgreSQL.
 * Redirects to `/admin/login` if unauthorized.
 */
export async function requireAdmin() {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();

  if (!email) {
    redirect("/admin/login");
  }

  const admin = await prisma.adminUser.findFirst({
    where: {
      active: true,
      email,
    },
  });

  if (!admin) {
    redirect("/admin/login?error=AccessDenied");
  }

  return { session, admin };
}
