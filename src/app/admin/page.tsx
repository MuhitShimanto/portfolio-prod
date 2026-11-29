import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { AdminConsole } from "@/components/admin/AdminConsole";

async function AdminContent() {
  const { admin } = await requireAdmin();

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
    visitorLogs,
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
    prisma.visitorLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0B0B] p-6 font-mono text-sm text-[#F5F0E6]">
        Database is connected, but no SiteProfile record exists yet. Run{" "}
        <code className="mx-1.5 border border-[#F5F0E6]/20 px-2 py-0.5">
          pnpm prisma db seed
        </code>{" "}
        to initialize default portfolio data.
      </div>
    );
  }

  return (
    <AdminConsole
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
      visitorLogs={visitorLogs}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0B0B0B] font-mono text-xs text-[#A3A098]">
          Loading Admin Console...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
