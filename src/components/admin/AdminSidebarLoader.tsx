import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import {
  AdminSidebar,
  type AdminSidebarCounts,
} from "@/components/admin/AdminSidebar";

async function fetchAdminSidebarCounts(): Promise<AdminSidebarCounts> {
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [
    projects,
    education,
    experience,
    skills,
    messagesTotal,
    messagesUnread,
    securityTotal,
    securityUnresolved,
    views24h,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.education.count(),
    prisma.experience.count(),
    prisma.skill.count(),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { status: "UNREAD" } }),
    prisma.securityEvent.count(),
    prisma.securityEvent.count({ where: { resolved: false } }),
    prisma.visitorLog.count({ where: { createdAt: { gte: since24h } } }),
  ]);

  return {
    projects,
    education,
    experience,
    skills,
    messagesTotal,
    messagesUnread,
    securityTotal,
    securityUnresolved,
    views24h,
  };
}

export async function AdminSidebarLoader() {
  const { admin } = await requireAdmin();
  const counts = await fetchAdminSidebarCounts();

  return <AdminSidebar email={admin.email} counts={counts} />;
}
