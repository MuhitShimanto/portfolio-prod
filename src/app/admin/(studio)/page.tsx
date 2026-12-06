import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { AdminConsole } from "@/components/admin/AdminConsole";
import { resolveAdminTab } from "@/components/admin/admin-tabs";

async function AdminContent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ admin }, params] = await Promise.all([requireAdmin(), searchParams]);
  const tab = resolveAdminTab(params.tab);

  const [
    profile,
    navItems,
    projects,
    experiences,
    education,
    skills,
    messages,
    adminUsers,
    securityEvents,
  ] = await Promise.all([
    prisma.siteProfile.findUnique({ where: { id: "default" } }),
    prisma.navItem.findMany({ orderBy: { order: "asc" } }),
    prisma.project.findMany({ orderBy: { order: "asc" } }),
    prisma.experience.findMany({ orderBy: { order: "asc" } }),
    prisma.education.findMany({ orderBy: { order: "asc" } }),
    prisma.skill.findMany({ orderBy: { order: "asc" } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.adminUser.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.securityEvent.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  if (!profile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6 font-mono text-sm text-[#0B0B0B]">
        Database is connected, but no SiteProfile record exists yet. Run{" "}
        <code className="mx-1.5 border border-[#0B0B0B]/20 bg-[#FAF7F0] px-2 py-0.5">
          pnpm prisma db seed
        </code>{" "}
        to initialize default portfolio data.
      </div>
    );
  }

  return (
    <AdminConsole
      tab={tab}
      adminEmail={admin.email}
      profile={profile}
      navItems={navItems}
      projects={projects}
      experiences={experiences}
      education={education}
      skills={skills}
      messages={messages}
      adminUsers={adminUsers}
      securityEvents={securityEvents}
    />
  );
}

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F0E6] font-mono text-xs text-[#5A5750]">
          Loading Admin Console...
        </div>
      }
    >
      <AdminContent searchParams={searchParams} />
    </Suspense>
  );
}
