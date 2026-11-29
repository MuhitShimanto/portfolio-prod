"use server";

import { revalidatePath, updateTag } from "next/cache";
import type { MessageStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import { signOut } from "@/auth";

function refreshPublicCache() {
  updateTag("portfolio-data");
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function signOutAction() {
  await signOut({ redirectTo: "/admin/login" });
}

export async function updateSectionTogglesAction(formData: FormData) {
  await requireAdmin();

  const keys = [
    "showPreloader",
    "showAvailability",
    "showBookingCta",
    "showHeroBento",
    "showProjects",
    "showExperience",
    "showStack",
    "showContact",
  ] as const;

  const data: Record<string, boolean> = {};
  for (const key of keys) {
    data[key] = formData.get(key) === "on";
  }

  await prisma.siteProfile.update({
    where: { id: "default" },
    data,
  });

  refreshPublicCache();
}

export async function updateProfileAction(formData: FormData) {
  await requireAdmin();

  const metricsRaw = String(formData.get("metrics") ?? "[]");
  let parsedMetrics: unknown = [];
  try {
    parsedMetrics = JSON.parse(metricsRaw);
  } catch {
    parsedMetrics = [];
  }

  await prisma.siteProfile.update({
    where: { id: "default" },
    data: {
      name: String(formData.get("name") ?? "").trim(),
      roleTitle: String(formData.get("roleTitle") ?? "").trim(),
      headline: String(formData.get("headline") ?? "").trim(),
      subheadline: String(formData.get("subheadline") ?? "").trim(),
      availabilityBadge: String(formData.get("availabilityBadge") ?? "").trim(),
      bio: String(formData.get("bio") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      bookingUrl: String(formData.get("bookingUrl") ?? "").trim() || null,
      githubUrl: String(formData.get("githubUrl") ?? "").trim() || null,
      linkedinUrl: String(formData.get("linkedinUrl") ?? "").trim() || null,
      twitterUrl: String(formData.get("twitterUrl") ?? "").trim() || null,
      metrics: Array.isArray(parsedMetrics) ? parsedMetrics : [],
    },
  });

  refreshPublicCache();
}

export async function createNavItemAction(formData: FormData) {
  await requireAdmin();

  await prisma.navItem.create({
    data: {
      label: String(formData.get("label") ?? "").trim(),
      href: String(formData.get("href") ?? "#").trim(),
      order: Number(formData.get("order") ?? 0) || 0,
      isExternal: formData.get("isExternal") === "on",
      visible: true,
    },
  });

  refreshPublicCache();
}

export async function toggleNavItemAction(id: string, visible: boolean) {
  await requireAdmin();
  await prisma.navItem.update({ where: { id }, data: { visible } });
  refreshPublicCache();
}

export async function updateNavItemAction(id: string, formData: FormData) {
  await requireAdmin();
  await prisma.navItem.update({
    where: { id },
    data: {
      label: String(formData.get("label") ?? "").trim(),
      href: String(formData.get("href") ?? "#").trim(),
      order: Number(formData.get("order") ?? 0) || 0,
      isExternal: formData.get("isExternal") === "on",
    },
  });
  refreshPublicCache();
}

export async function deleteNavItemAction(id: string) {
  await requireAdmin();
  await prisma.navItem.delete({ where: { id } });
  refreshPublicCache();
}

export async function createProjectAction(formData: FormData) {
  await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const slug =
    rawSlug ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const techStack = String(formData.get("techStack") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const highlights = String(formData.get("highlights") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  await prisma.project.create({
    data: {
      title,
      slug,
      tagline: String(formData.get("tagline") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      category: String(formData.get("category") ?? "SaaS").trim(),
      metricsBadge: String(formData.get("metricsBadge") ?? "").trim() || null,
      liveUrl: String(formData.get("liveUrl") ?? "").trim() || null,
      repoUrl: String(formData.get("repoUrl") ?? "").trim() || null,
      techStack,
      highlights,
      featured: formData.get("featured") === "on",
      published: formData.get("published") === "on",
      order: Number(formData.get("order") ?? 0) || 0,
    },
  });

  refreshPublicCache();
}

export async function toggleProjectFlagAction(
  id: string,
  field: "published" | "featured",
  value: boolean
) {
  await requireAdmin();
  await prisma.project.update({ where: { id }, data: { [field]: value } });
  refreshPublicCache();
}

export async function updateProjectAction(id: string, formData: FormData) {
  await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const slug =
    rawSlug ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const techStack = String(formData.get("techStack") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const highlights = String(formData.get("highlights") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  await prisma.project.update({
    where: { id },
    data: {
      title,
      slug,
      tagline: String(formData.get("tagline") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      category: String(formData.get("category") ?? "SaaS").trim(),
      metricsBadge: String(formData.get("metricsBadge") ?? "").trim() || null,
      liveUrl: String(formData.get("liveUrl") ?? "").trim() || null,
      repoUrl: String(formData.get("repoUrl") ?? "").trim() || null,
      techStack,
      highlights,
      featured: formData.get("featured") === "on",
      published: formData.get("published") === "on",
      order: Number(formData.get("order") ?? 0) || 0,
    },
  });

  refreshPublicCache();
}

export async function deleteProjectAction(id: string) {
  await requireAdmin();
  await prisma.project.delete({ where: { id } });
  refreshPublicCache();
}

export async function createExperienceAction(formData: FormData) {
  await requireAdmin();

  const highlights = String(formData.get("highlights") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const techUsed = String(formData.get("techUsed") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  await prisma.experience.create({
    data: {
      company: String(formData.get("company") ?? "").trim(),
      role: String(formData.get("role") ?? "").trim(),
      period: String(formData.get("period") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      highlights,
      techUsed,
      order: Number(formData.get("order") ?? 0) || 0,
    },
  });

  refreshPublicCache();
}

export async function deleteExperienceAction(id: string) {
  await requireAdmin();
  await prisma.experience.delete({ where: { id } });
  refreshPublicCache();
}

export async function updateExperienceAction(id: string, formData: FormData) {
  await requireAdmin();

  const highlights = String(formData.get("highlights") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const techUsed = String(formData.get("techUsed") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  await prisma.experience.update({
    where: { id },
    data: {
      company: String(formData.get("company") ?? "").trim(),
      role: String(formData.get("role") ?? "").trim(),
      period: String(formData.get("period") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      highlights,
      techUsed,
      order: Number(formData.get("order") ?? 0) || 0,
    },
  });

  refreshPublicCache();
}

export async function createEducationAction(formData: FormData) {
  await requireAdmin();

  const highlights = String(formData.get("highlights") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const coursework = String(formData.get("coursework") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  await prisma.education.create({
    data: {
      institution: String(formData.get("institution") ?? "").trim(),
      degree: String(formData.get("degree") ?? "").trim(),
      period: String(formData.get("period") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim(),
      grade: String(formData.get("grade") ?? "").trim() || null,
      showGrade: formData.get("showGrade") === "on",
      description: String(formData.get("description") ?? "").trim(),
      highlights,
      coursework,
      order: Number(formData.get("order") ?? 0) || 0,
    },
  });

  refreshPublicCache();
}

export async function deleteEducationAction(id: string) {
  await requireAdmin();
  await prisma.education.delete({ where: { id } });
  refreshPublicCache();
}

export async function toggleEducationGradeAction(id: string, showGrade: boolean) {
  await requireAdmin();
  await prisma.education.update({ where: { id }, data: { showGrade } });
  refreshPublicCache();
}

export async function updateEducationAction(id: string, formData: FormData) {
  await requireAdmin();

  const highlights = String(formData.get("highlights") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const coursework = String(formData.get("coursework") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  await prisma.education.update({
    where: { id },
    data: {
      institution: String(formData.get("institution") ?? "").trim(),
      degree: String(formData.get("degree") ?? "").trim(),
      period: String(formData.get("period") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim(),
      grade: String(formData.get("grade") ?? "").trim() || null,
      showGrade: formData.get("showGrade") === "on",
      description: String(formData.get("description") ?? "").trim(),
      highlights,
      coursework,
      order: Number(formData.get("order") ?? 0) || 0,
    },
  });

  refreshPublicCache();
}

export async function createSkillAction(formData: FormData) {
  await requireAdmin();

  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;

  await prisma.skill.create({
    data: {
      name: String(formData.get("name") ?? "").trim(),
      category: String(formData.get("category") ?? "Frontend").trim(),
      imageUrl,
      proficiency: String(formData.get("proficiency") ?? "Core").trim(),
      order: Number(formData.get("order") ?? 0) || 0,
    },
  });

  refreshPublicCache();
}

export async function deleteSkillAction(id: string) {
  await requireAdmin();
  await prisma.skill.delete({ where: { id } });
  refreshPublicCache();
}

export async function updateSkillAction(id: string, formData: FormData) {
  await requireAdmin();

  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;

  await prisma.skill.update({
    where: { id },
    data: {
      name: String(formData.get("name") ?? "").trim(),
      category: String(formData.get("category") ?? "Frontend").trim(),
      imageUrl,
      proficiency: String(formData.get("proficiency") ?? "Core").trim(),
      order: Number(formData.get("order") ?? 0) || 0,
    },
  });

  refreshPublicCache();
}

export async function updateMessageStatusAction(id: string, status: MessageStatus) {
  await requireAdmin();
  await prisma.contactMessage.update({ where: { id }, data: { status } });
  revalidatePath("/admin");
}

export async function deleteMessageAction(id: string) {
  await requireAdmin();
  await prisma.contactMessage.delete({ where: { id } });
  revalidatePath("/admin");
}

export async function addAdminUserAction(formData: FormData) {
  await requireAdmin();

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const githubUsername = String(formData.get("githubUsername") ?? "").trim() || null;
  const name = String(formData.get("name") ?? "").trim() || null;

  if (!email) return;

  await prisma.adminUser.upsert({
    where: { email },
    update: { active: true, githubUsername, name },
    create: { email, githubUsername, name, active: true },
  });

  revalidatePath("/admin");
}

export async function toggleAdminUserAction(id: string, active: boolean) {
  await requireAdmin();
  await prisma.adminUser.update({ where: { id }, data: { active } });
  revalidatePath("/admin");
}

export async function toggleSecurityEventResolvedAction(id: string, resolved: boolean) {
  await requireAdmin();
  await prisma.securityEvent.update({ where: { id }, data: { resolved } });
  revalidatePath("/admin");
}

export async function deleteSecurityEventAction(id: string) {
  await requireAdmin();
  await prisma.securityEvent.delete({ where: { id } });
  revalidatePath("/admin");
}

export async function clearResolvedSecurityEventsAction() {
  await requireAdmin();
  await prisma.securityEvent.deleteMany({ where: { resolved: true } });
  revalidatePath("/admin");
}
