"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AdminUser,
  ContactMessage,
  Education,
  Experience,
  NavItem,
  Project,
  SecurityEvent,
  SiteProfile,
  Skill,
  VisitorLog,
} from "@prisma/client";
import {
  addAdminUserAction,
  clearResolvedSecurityEventsAction,
  createEducationAction,
  createExperienceAction,
  createNavItemAction,
  createProjectAction,
  createSkillAction,
  deleteEducationAction,
  deleteExperienceAction,
  deleteMessageAction,
  deleteNavItemAction,
  deleteProjectAction,
  deleteSecurityEventAction,
  deleteSkillAction,
  signOutAction,
  toggleAdminUserAction,
  toggleEducationGradeAction,
  toggleNavItemAction,
  toggleProjectFlagAction,
  toggleSecurityEventResolvedAction,
  updateEducationAction,
  updateExperienceAction,
  updateMessageStatusAction,
  updateNavItemAction,
  updateProfileAction,
  updateProjectAction,
  updateSectionTogglesAction,
  updateSkillAction,
} from "@/app/admin/actions";
import {
  AdminConfirmModal,
  AdminToast,
  Spinner,
  type ConfirmDialogState,
  type ToastState,
} from "@/components/admin/AdminDialogs";
import { OsmoButton } from "@/components/OsmoButton";
import { PixelTerminal } from "@/components/PixelIcons";

type TabId =
  | "layout"
  | "profile"
  | "projects"
  | "education"
  | "experience"
  | "stack"
  | "messages"
  | "access"
  | "security";

interface AdminConsoleProps {
  adminEmail: string;
  profile: SiteProfile;
  navItems: NavItem[];
  projects: Project[];
  experiences: Experience[];
  education: Education[];
  skills: Skill[];
  messages: ContactMessage[];
  adminUsers: AdminUser[];
  securityEvents: SecurityEvent[];
  visitorLogs: VisitorLog[];
}

const SECTION_TOGGLES = [
  { key: "showPreloader", label: "Multilingual Intro Preloader" },
  { key: "showAvailability", label: "Availability Badge (Navbar & Hero)" },
  { key: "showBookingCta", label: "Book a Call CTA" },
  { key: "showHeroBento", label: "Hero Metrics & Featured Bento" },
  { key: "showProjects", label: "Projects & Case Studies Section" },
  { key: "showExperience", label: "Experience Timeline Section" },
  { key: "showStack", label: "Tech Stack Section" },
  { key: "showContact", label: "Contact Form & Socials Section" },
] as const;

export function AdminConsole({
  adminEmail,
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
}: AdminConsoleProps) {
  const [tab, setTab] = useState<TabId>("layout");
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [editingNav, setEditingNav] = useState<NavItem | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingEducation, setEditingEducation] = useState<Education | null>(null);
  const [editingExperience, setEditingExperience] = useState<Experience | null>(null);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [confirmPending, setConfirmPending] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, tone: "success" | "error" = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, tone });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const runAction = async (
    key: string,
    fn: () => Promise<void>,
    successMessage: string,
    onSuccess?: () => void
  ) => {
    setPendingKey(key);
    try {
      await fn();
      onSuccess?.();
      showToast(successMessage, "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Action failed. Please try again.";
      showToast(msg, "error");
    } finally {
      setPendingKey(null);
    }
  };

  const handleConfirm = async () => {
    if (!confirmDialog) return;
    setConfirmPending(true);
    try {
      await confirmDialog.onConfirm();
      setConfirmDialog(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Action failed. Please try again.";
      showToast(msg, "error");
    } finally {
      setConfirmPending(false);
    }
  };

  const unreadCount = messages.filter((m) => m.status === "UNREAD").length;
  const unresolvedHazards = securityEvents.filter((e) => !e.resolved).length;
  const uniqueViewersCount = new Set(visitorLogs.map((v) => v.visitorId)).size;

  const tabs: { id: TabId; label: string; count?: number; highlight?: boolean }[] = [
    { id: "layout", label: "Layout & Nav" },
    { id: "profile", label: "Profile & Hero" },
    { id: "projects", label: "Projects", count: projects.length },
    { id: "education", label: "Education", count: education.length },
    { id: "experience", label: "Experience", count: experiences.length },
    { id: "stack", label: "Tech Stack", count: skills.length },
    {
      id: "messages",
      label: "Messages",
      count: unreadCount > 0 ? unreadCount : messages.length,
      highlight: unreadCount > 0,
    },
    {
      id: "security",
      label: "Security Audit",
      count: unresolvedHazards > 0 ? unresolvedHazards : securityEvents.length,
      highlight: unresolvedHazards > 0,
    },
    { id: "access", label: "Admin Access" },
  ];

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#0B0B0B]">
      {/* Dark Hero Header (matching public hero palette) */}
      <header className="bg-pixel-grid border-b border-[#0B0B0B]/10 bg-[#0B0B0B] text-[#F5F0E6]">
        <div className="mx-auto max-w-6xl px-4 pt-6 pb-7 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#F5F0E6]/15 bg-[#121212] text-[#455CE9]">
                <PixelTerminal className="h-4 w-4" />
              </span>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="font-hero text-xl font-bold tracking-tight text-[#F5F0E6]">
                    Portfolio Studio
                  </h1>
                  <span className="rounded-full border border-[#F5F0E6]/15 bg-[#171717] px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-[#A3A098] uppercase">
                    Admin
                  </span>
                </div>
                <p className="font-mono text-[11px] text-[#A3A098]">
                  Signed in as <span className="text-[#F5F0E6]">{adminEmail}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <OsmoButton
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                size="sm"
                icon="upRight"
              >
                View Live Site
              </OsmoButton>

              <button
                type="button"
                disabled={pendingKey === "signout"}
                onClick={() =>
                  setConfirmDialog({
                    title: "Sign out of Admin Studio?",
                    description:
                      "You will need to authenticate again with Google or GitHub OAuth to manage your portfolio.",
                    confirmLabel: "Sign Out",
                    tone: "primary",
                    onConfirm: async () => {
                      await signOutAction();
                    },
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F5F0E6]/15 bg-[#121212] px-4 py-1.5 font-mono text-xs text-[#A3A098] transition-colors hover:border-[#F5F0E6]/35 hover:text-[#F5F0E6] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pendingKey === "signout" && <Spinner className="h-3 w-3" />}
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Pill Tab Switcher */}
          <nav
            aria-label="Admin sections"
            className="mt-7 flex flex-wrap items-center gap-2"
          >
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 font-mono text-xs transition-all duration-200 ${
                    active
                      ? "bg-[#455CE9] font-semibold text-[#F5F0E6] shadow-sm"
                      : "border border-[#F5F0E6]/12 bg-[#121212] text-[#A3A098] hover:border-[#F5F0E6]/30 hover:text-[#F5F0E6]"
                  }`}
                >
                  <span>{t.label}</span>
                  {typeof t.count === "number" && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                        active
                          ? "bg-[#F5F0E6]/20 text-[#F5F0E6]"
                          : t.highlight
                            ? "bg-[#455CE9] text-[#F5F0E6]"
                            : "bg-[#1D1D1D] text-[#A3A098]"
                      }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Warm Cream Workspace */}
      <main className="bg-saas-grid-light mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* LAYOUT & NAV TAB */}
        {tab === "layout" && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Section Visibility */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                void runAction(
                  "save-visibility",
                  () => updateSectionTogglesAction(fd),
                  "Section visibility updated"
                );
              }}
              className="rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-xs sm:p-7"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
                  Section &amp; Feature Visibility
                </h2>
                <span className="rounded-full bg-[#455CE9]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#455CE9]">
                  Live Toggle
                </span>
              </div>

              <div className="mt-5 space-y-2.5">
                {SECTION_TOGGLES.map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#0B0B0B]/8 bg-[#FFFFFF] px-4 py-3 transition-colors hover:border-[#455CE9]/30"
                  >
                    <span className="text-sm font-medium text-[#0B0B0B]">{item.label}</span>
                    <input
                      type="checkbox"
                      name={item.key}
                      defaultChecked={Boolean(profile[item.key])}
                      className="h-4 w-4 cursor-pointer accent-[#455CE9]"
                    />
                  </label>
                ))}
              </div>

              <div className="mt-6">
                <OsmoButton
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={pendingKey === "save-visibility"}
                  icon={pendingKey === "save-visibility" ? "none" : "right"}
                  startIcon={
                    pendingKey === "save-visibility" ? (
                      <Spinner className="h-3.5 w-3.5" />
                    ) : undefined
                  }
                >
                  {pendingKey === "save-visibility" ? "Saving..." : "Save Visibility"}
                </OsmoButton>
              </div>
            </form>

            {/* Navigation Items */}
            <div className="rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-xs sm:p-7">
              <h2 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
                Navbar Links
              </h2>

              <div className="mt-5 space-y-2.5">
                {navItems.map((item) => {
                  const toggleKey = `nav-toggle-${item.id}`;
                  const delKey = `nav-del-${item.id}`;
                  const isEditing = editingNav?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl border bg-[#FFFFFF] px-4 py-3 transition-colors ${
                        isEditing ? "border-[#455CE9] ring-2 ring-[#455CE9]/15" : "border-[#0B0B0B]/8"
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="text-sm font-semibold text-[#0B0B0B]">
                          {item.label}
                        </span>
                        <span className="ml-2 font-mono text-xs text-[#6E6B64]">
                          {item.href} (#{item.order})
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingNav(isEditing ? null : item)}
                          className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                            isEditing
                              ? "bg-[#0B0B0B] text-[#F5F0E6]"
                              : "border border-[#0B0B0B]/15 bg-[#FAF7F0] text-[#0B0B0B] hover:border-[#455CE9] hover:text-[#455CE9]"
                          }`}
                        >
                          {isEditing ? "Editing" : "Edit"}
                        </button>
                        <button
                          type="button"
                          disabled={pendingKey === toggleKey}
                          onClick={() =>
                            void runAction(
                              toggleKey,
                              () => toggleNavItemAction(item.id, !item.visible),
                              `${item.label} is now ${!item.visible ? "shown" : "hidden"}`
                            )
                          }
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors disabled:opacity-50 ${
                            item.visible
                              ? "bg-[#455CE9] text-[#F5F0E6]"
                              : "border border-[#0B0B0B]/15 bg-[#F5F0E6] text-[#5A5750]"
                          }`}
                        >
                          {pendingKey === toggleKey && <Spinner className="h-3 w-3" />}
                          <span>{item.visible ? "Shown" : "Hidden"}</span>
                        </button>
                        <button
                          type="button"
                          disabled={pendingKey === delKey}
                          onClick={() =>
                            setConfirmDialog({
                              title: `Delete "${item.label}" link?`,
                              description:
                                "This navigation link will be removed from your public header and drawer.",
                              confirmLabel: "Delete Link",
                              tone: "danger",
                              onConfirm: () =>
                                runAction(
                                  delKey,
                                  () => deleteNavItemAction(item.id),
                                  `Deleted "${item.label}"`,
                                  () => {
                                    if (editingNav?.id === item.id) setEditingNav(null);
                                  }
                                ),
                            })
                          }
                          className="cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                        >
                          Del
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                key={editingNav?.id ?? "new-nav"}
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const fd = new FormData(form);
                  if (editingNav) {
                    const id = editingNav.id;
                    void runAction(
                      "nav-save",
                      () => updateNavItemAction(id, fd),
                      "Navbar link updated",
                      () => setEditingNav(null)
                    );
                  } else {
                    void runAction(
                      "nav-create",
                      () => createNavItemAction(fd),
                      "Navbar link added",
                      () => form.reset()
                    );
                  }
                }}
                className="mt-6 grid gap-3 border-t border-[#0B0B0B]/10 pt-5 sm:grid-cols-3"
              >
                <input
                  required
                  name="label"
                  defaultValue={editingNav?.label ?? ""}
                  placeholder="Label (e.g. Blog)"
                  className="rounded-xl border border-[#0B0B0B]/12 bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#0B0B0B] placeholder:text-[#6E6B64] focus:border-[#455CE9] focus:outline-none"
                />
                <input
                  required
                  name="href"
                  defaultValue={editingNav?.href ?? ""}
                  placeholder="#section or https://..."
                  className="rounded-xl border border-[#0B0B0B]/12 bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#0B0B0B] placeholder:text-[#6E6B64] focus:border-[#455CE9] focus:outline-none"
                />
                <input
                  name="order"
                  type="number"
                  defaultValue={editingNav?.order ?? navItems.length + 1}
                  className="rounded-xl border border-[#0B0B0B]/12 bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#0B0B0B] focus:border-[#455CE9] focus:outline-none"
                />
                <label className="flex cursor-pointer items-center gap-2 font-mono text-xs text-[#5A5750] sm:col-span-2">
                  <input
                    type="checkbox"
                    name="isExternal"
                    defaultChecked={editingNav?.isExternal ?? false}
                    className="accent-[#455CE9]"
                  />
                  External link
                </label>
                <div className="flex items-center justify-end gap-2">
                  {editingNav && (
                    <button
                      type="button"
                      onClick={() => setEditingNav(null)}
                      className="cursor-pointer rounded-full border border-[#0B0B0B]/15 bg-[#FFFFFF] px-3.5 py-2 font-mono text-[11px] text-[#5A5750] hover:border-[#0B0B0B]/35"
                    >
                      Cancel
                    </button>
                  )}
                  <OsmoButton
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={pendingKey === "nav-create" || pendingKey === "nav-save"}
                    icon={
                      pendingKey === "nav-create" || pendingKey === "nav-save" ? "none" : "right"
                    }
                    startIcon={
                      pendingKey === "nav-create" || pendingKey === "nav-save" ? (
                        <Spinner className="h-3 w-3" />
                      ) : undefined
                    }
                  >
                    {editingNav
                      ? pendingKey === "nav-save"
                        ? "Saving..."
                        : "Save Link"
                      : pendingKey === "nav-create"
                        ? "Adding..."
                        : "Add Link"}
                  </OsmoButton>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* PROFILE & HERO TAB */}
        {tab === "profile" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              void runAction(
                "save-profile",
                () => updateProfileAction(fd),
                "Profile & hero content saved"
              );
            }}
            className="space-y-5 rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-xs sm:p-8"
          >
            <h2 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
              Profile &amp; Hero Content
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" name="name" defaultValue={profile.name} />
              <Field label="Role Title" name="roleTitle" defaultValue={profile.roleTitle} />
              <Field label="Location" name="location" defaultValue={profile.location} />
              <Field label="Email" name="email" defaultValue={profile.email} />
              <Field
                label="WhatsApp URL or Phone"
                name="whatsappUrl"
                defaultValue={profile.whatsappUrl ?? ""}
                placeholder="https://wa.me/8801XXXXXXXXX or +8801XXXXXXXXX"
              />
              <Field
                label="Messenger URL or Username"
                name="messengerUrl"
                defaultValue={profile.messengerUrl ?? ""}
                placeholder="https://m.me/username or username"
              />
              <Field
                label="Availability Badge"
                name="availabilityBadge"
                defaultValue={profile.availabilityBadge}
              />
              <Field
                label="Booking URL"
                name="bookingUrl"
                defaultValue={profile.bookingUrl ?? ""}
              />
              <Field label="GitHub URL" name="githubUrl" defaultValue={profile.githubUrl ?? ""} />
              <Field
                label="LinkedIn URL"
                name="linkedinUrl"
                defaultValue={profile.linkedinUrl ?? ""}
              />
              <Field
                label="X / Twitter URL"
                name="twitterUrl"
                defaultValue={profile.twitterUrl ?? ""}
              />
              <Field
                label="Resume / CV URL"
                name="resumeUrl"
                defaultValue={profile.resumeUrl ?? ""}
                placeholder="https://drive.google.com/... or /resume.pdf"
              />
            </div>

            <Field label="Hero Headline" name="headline" defaultValue={profile.headline} />
            <TextAreaField
              label="About Subheadline"
              name="subheadline"
              defaultValue={profile.subheadline}
            />
            <TextAreaField
              label="About Hook (Bio — wrap words in ==like this== to highlight)"
              name="bio"
              defaultValue={profile.bio}
            />
            <TextAreaField
              label="Hero Metrics (JSON array of {label, value})"
              name="metrics"
              defaultValue={JSON.stringify(profile.metrics, null, 2)}
            />

            <div className="pt-2">
              <OsmoButton
                type="submit"
                variant="primary"
                size="md"
                disabled={pendingKey === "save-profile"}
                icon={pendingKey === "save-profile" ? "none" : "right"}
                startIcon={
                  pendingKey === "save-profile" ? (
                    <Spinner className="h-3.5 w-3.5" />
                  ) : undefined
                }
              >
                {pendingKey === "save-profile" ? "Saving..." : "Save Profile"}
              </OsmoButton>
            </div>
          </form>
        )}

        {/* PROJECTS TAB */}
        {tab === "projects" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              {projects.map((p) => {
                const pubKey = `proj-pub-${p.id}`;
                const featKey = `proj-feat-${p.id}`;
                const delKey = `proj-del-${p.id}`;
                const isEditing = editingProject?.id === p.id;
                return (
                  <div
                    key={p.id}
                    className={`flex flex-col justify-between gap-3 rounded-2xl border bg-[#FAF7F0] p-5 shadow-xs transition-colors sm:flex-row sm:items-center ${
                      isEditing ? "border-[#455CE9] ring-2 ring-[#455CE9]/15" : "border-[#0B0B0B]/10"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-hero text-base font-bold text-[#0B0B0B]">
                          {p.title}
                        </span>
                        <span className="rounded-full border border-[#0B0B0B]/10 bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-[11px] text-[#6E6B64]">
                          /{p.slug}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#5A5750]">{p.tagline}</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingProject(isEditing ? null : p)}
                        className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
                          isEditing
                            ? "bg-[#0B0B0B] text-[#F5F0E6]"
                            : "border border-[#0B0B0B]/15 bg-[#FFFFFF] text-[#0B0B0B] hover:border-[#455CE9] hover:text-[#455CE9]"
                        }`}
                      >
                        {isEditing ? "Editing" : "Edit"}
                      </button>

                      <button
                        type="button"
                        disabled={pendingKey === pubKey}
                        onClick={() =>
                          void runAction(
                            pubKey,
                            () => toggleProjectFlagAction(p.id, "published", !p.published),
                            `${p.title} marked as ${!p.published ? "Published" : "Draft"}`
                          )
                        }
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors disabled:opacity-50 ${
                          p.published
                            ? "bg-[#455CE9] text-[#F5F0E6]"
                            : "border border-[#0B0B0B]/15 bg-[#FFFFFF] text-[#5A5750]"
                        }`}
                      >
                        {pendingKey === pubKey && <Spinner className="h-3 w-3" />}
                        <span>{p.published ? "Published" : "Draft"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={pendingKey === featKey}
                        onClick={() =>
                          void runAction(
                            featKey,
                            () => toggleProjectFlagAction(p.id, "featured", !p.featured),
                            `${p.title} ${!p.featured ? "featured" : "unfeatured"}`
                          )
                        }
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors disabled:opacity-50 ${
                          p.featured
                            ? "bg-[#0B0B0B] text-[#F5F0E6]"
                            : "border border-[#0B0B0B]/15 bg-[#FFFFFF] text-[#5A5750]"
                        }`}
                      >
                        {pendingKey === featKey && <Spinner className="h-3 w-3" />}
                        <span>Featured</span>
                      </button>

                      <button
                        type="button"
                        disabled={pendingKey === delKey}
                        onClick={() =>
                          setConfirmDialog({
                            title: `Delete project "${p.title}"?`,
                            description:
                              "This permanently removes the project from your portfolio and database.",
                            confirmLabel: "Delete Project",
                            tone: "danger",
                            onConfirm: () =>
                              runAction(
                                delKey,
                                () => deleteProjectAction(p.id),
                                `Deleted project "${p.title}"`,
                                () => {
                                  if (editingProject?.id === p.id) setEditingProject(null);
                                }
                              ),
                          })
                        }
                        className="cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              key={editingProject?.id ?? "new-project"}
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const fd = new FormData(form);
                if (editingProject) {
                  const id = editingProject.id;
                  void runAction(
                    "proj-save",
                    () => updateProjectAction(id, fd),
                    "Project updated",
                    () => setEditingProject(null)
                  );
                } else {
                  void runAction(
                    "proj-create",
                    () => createProjectAction(fd),
                    "Project created",
                    () => form.reset()
                  );
                }
              }}
              className="h-fit space-y-3.5 rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-xs lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
                  {editingProject ? `Edit: ${editingProject.title}` : "+ New Project"}
                </h3>
                {editingProject && (
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="cursor-pointer font-mono text-[11px] text-[#5A5750] hover:text-[#0B0B0B] hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>
              <Field label="Title" name="title" defaultValue={editingProject?.title ?? ""} required />
              <Field label="Slug (optional)" name="slug" defaultValue={editingProject?.slug ?? ""} />
              <Field
                label="Category (SaaS / Full-Stack / Frontend / Open Source)"
                name="category"
                defaultValue={editingProject?.category ?? "SaaS"}
              />
              <Field label="Tagline" name="tagline" defaultValue={editingProject?.tagline ?? ""} required />
              <TextAreaField
                label="Problem It Solves"
                name="problemStatement"
                defaultValue={editingProject?.problemStatement ?? ""}
              />
              <TextAreaField
                label="Description"
                name="description"
                defaultValue={editingProject?.description ?? ""}
                required
              />
              <Field
                label="Tech Stack (comma separated)"
                name="techStack"
                defaultValue={
                  editingProject
                    ? editingProject.techStack.join(", ")
                    : "Next.js, TypeScript, PostgreSQL"
                }
              />
              <TextAreaField
                label="Highlights / Top Features (one per line)"
                name="highlights"
                defaultValue={editingProject ? editingProject.highlights.join("\n") : ""}
              />
              <Field
                label="Primary Image URL / Path"
                name="imageUrl"
                defaultValue={editingProject?.imageUrl ?? ""}
              />
              <TextAreaField
                label="Gallery Images (one path or URL per line)"
                name="images"
                defaultValue={editingProject ? editingProject.images.join("\n") : ""}
              />
              <Field
                label="Metrics Badge (e.g. 12k+ MAU)"
                name="metricsBadge"
                defaultValue={editingProject?.metricsBadge ?? ""}
              />
              <Field label="Live URL" name="liveUrl" defaultValue={editingProject?.liveUrl ?? ""} />
              <Field label="Frontend / Primary Repo URL" name="repoUrl" defaultValue={editingProject?.repoUrl ?? ""} />
              <Field
                label="Backend Repo URL"
                name="backendRepoUrl"
                defaultValue={editingProject?.backendRepoUrl ?? ""}
              />
              <Field
                label="Order"
                name="order"
                type="number"
                defaultValue={String(editingProject?.order ?? projects.length + 1)}
              />
              <div className="flex gap-5 pt-1 font-mono text-xs text-[#0B0B0B]">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    name="published"
                    defaultChecked={editingProject ? editingProject.published : true}
                    className="accent-[#455CE9]"
                  />
                  Published
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    name="featured"
                    defaultChecked={editingProject?.featured ?? false}
                    className="accent-[#455CE9]"
                  />
                  Featured
                </label>
              </div>
              <div className="pt-2">
                <OsmoButton
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={pendingKey === "proj-create" || pendingKey === "proj-save"}
                  icon={
                    pendingKey === "proj-create" || pendingKey === "proj-save" ? "none" : "right"
                  }
                  startIcon={
                    pendingKey === "proj-create" || pendingKey === "proj-save" ? (
                      <Spinner className="h-3.5 w-3.5" />
                    ) : undefined
                  }
                  className="w-full"
                >
                  {editingProject
                    ? pendingKey === "proj-save"
                      ? "Saving..."
                      : "Save Project"
                    : pendingKey === "proj-create"
                      ? "Creating..."
                      : "Create Project"}
                </OsmoButton>
              </div>
            </form>
          </div>
        )}

        {/* EDUCATION TAB */}
        {tab === "education" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              {education.map((edu) => {
                const gradeKey = `edu-grade-${edu.id}`;
                const delKey = `edu-del-${edu.id}`;
                const isEditing = editingEducation?.id === edu.id;
                return (
                  <div
                    key={edu.id}
                    className={`flex items-start justify-between gap-4 rounded-2xl border bg-[#FAF7F0] p-5 shadow-xs transition-colors ${
                      isEditing ? "border-[#455CE9] ring-2 ring-[#455CE9]/15" : "border-[#0B0B0B]/10"
                    }`}
                  >
                    <div>
                      <div className="font-hero text-base font-bold text-[#0B0B0B]">
                        {edu.degree} @ {edu.institution}
                      </div>
                      <div className="mt-1 font-mono text-xs text-[#6E6B64]">
                        {edu.period} · {edu.location}
                        {edu.grade ? ` · ${edu.grade}` : ""}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#5A5750]">
                        {edu.description}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={pendingKey === gradeKey}
                        onClick={() =>
                          void runAction(
                            gradeKey,
                            () => toggleEducationGradeAction(edu.id, !edu.showGrade),
                            `${edu.institution} result is now ${!edu.showGrade ? "shown" : "hidden"}`
                          )
                        }
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors disabled:opacity-50 ${
                          edu.showGrade
                            ? "bg-[#455CE9] text-[#F5F0E6]"
                            : "border border-[#0B0B0B]/15 bg-[#FFFFFF] text-[#5A5750]"
                        }`}
                      >
                        {pendingKey === gradeKey && <Spinner className="h-3 w-3" />}
                        <span>{edu.showGrade ? "Result Shown" : "Result Hidden"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingEducation(isEditing ? null : edu)}
                        className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
                          isEditing
                            ? "bg-[#0B0B0B] text-[#F5F0E6]"
                            : "border border-[#0B0B0B]/15 bg-[#FFFFFF] text-[#0B0B0B] hover:border-[#455CE9] hover:text-[#455CE9]"
                        }`}
                      >
                        {isEditing ? "Editing" : "Edit"}
                      </button>
                      <button
                        type="button"
                        disabled={pendingKey === delKey}
                        onClick={() =>
                          setConfirmDialog({
                            title: `Delete "${edu.degree} @ ${edu.institution}"?`,
                            description:
                              "This education entry will be permanently removed from your timeline.",
                            confirmLabel: "Delete Education",
                            tone: "danger",
                            onConfirm: () =>
                              runAction(
                                delKey,
                                () => deleteEducationAction(edu.id),
                                `Deleted ${edu.institution}`,
                                () => {
                                  if (editingEducation?.id === edu.id) setEditingEducation(null);
                                }
                              ),
                          })
                        }
                        className="cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              key={editingEducation?.id ?? "new-edu"}
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const fd = new FormData(form);
                if (editingEducation) {
                  const id = editingEducation.id;
                  void runAction(
                    "edu-save",
                    () => updateEducationAction(id, fd),
                    "Education entry updated",
                    () => setEditingEducation(null)
                  );
                } else {
                  void runAction(
                    "edu-create",
                    () => createEducationAction(fd),
                    "Education entry added",
                    () => form.reset()
                  );
                }
              }}
              className="h-fit space-y-3.5 rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-xs lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
                  {editingEducation ? `Edit: ${editingEducation.institution}` : "+ Add Education"}
                </h3>
                {editingEducation && (
                  <button
                    type="button"
                    onClick={() => setEditingEducation(null)}
                    className="cursor-pointer font-mono text-[11px] text-[#5A5750] hover:text-[#0B0B0B] hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>
              <Field
                label="Institution"
                name="institution"
                defaultValue={editingEducation?.institution ?? ""}
                required
              />
              <Field
                label="Degree / Certificate"
                name="degree"
                defaultValue={editingEducation?.degree ?? ""}
                required
              />
              <Field
                label="Period (e.g. 2022 — Present)"
                name="period"
                defaultValue={editingEducation?.period ?? ""}
                required
              />
              <Field
                label="Location"
                name="location"
                defaultValue={editingEducation?.location ?? "Dhaka, Bangladesh"}
              />
              <Field
                label="Grade / CGPA (optional)"
                name="grade"
                defaultValue={editingEducation?.grade ?? ""}
                placeholder="CGPA: 3.80 / 4.00"
              />
              <TextAreaField
                label="Description"
                name="description"
                defaultValue={editingEducation?.description ?? ""}
                required
              />
              <TextAreaField
                label="Highlights (one per line)"
                name="highlights"
                defaultValue={editingEducation ? editingEducation.highlights.join("\n") : ""}
              />
              <Field
                label="Coursework (comma separated)"
                name="coursework"
                defaultValue={editingEducation ? editingEducation.coursework.join(", ") : ""}
              />
              <Field
                label="Order"
                name="order"
                type="number"
                defaultValue={String(editingEducation?.order ?? education.length + 1)}
              />
              <label className="flex cursor-pointer items-center gap-2 pt-1 font-mono text-xs text-[#0B0B0B]">
                <input
                  type="checkbox"
                  name="showGrade"
                  defaultChecked={editingEducation ? editingEducation.showGrade : true}
                  className="accent-[#455CE9]"
                />
                Show Result (Grade / CGPA)
              </label>
              <div className="pt-2">
                <OsmoButton
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={pendingKey === "edu-create" || pendingKey === "edu-save"}
                  icon={
                    pendingKey === "edu-create" || pendingKey === "edu-save" ? "none" : "right"
                  }
                  startIcon={
                    pendingKey === "edu-create" || pendingKey === "edu-save" ? (
                      <Spinner className="h-3.5 w-3.5" />
                    ) : undefined
                  }
                  className="w-full"
                >
                  {editingEducation
                    ? pendingKey === "edu-save"
                      ? "Saving..."
                      : "Save Education"
                    : pendingKey === "edu-create"
                      ? "Adding..."
                      : "Add Education"}
                </OsmoButton>
              </div>
            </form>
          </div>
        )}

        {/* EXPERIENCE TAB */}
        {tab === "experience" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              {experiences.map((exp) => {
                const delKey = `exp-del-${exp.id}`;
                const isEditing = editingExperience?.id === exp.id;
                return (
                  <div
                    key={exp.id}
                    className={`flex items-start justify-between gap-4 rounded-2xl border bg-[#FAF7F0] p-5 shadow-xs transition-colors ${
                      isEditing ? "border-[#455CE9] ring-2 ring-[#455CE9]/15" : "border-[#0B0B0B]/10"
                    }`}
                  >
                    <div>
                      <div className="font-hero text-base font-bold text-[#0B0B0B]">
                        {exp.role} @ {exp.company}
                      </div>
                      <div className="mt-1 font-mono text-xs text-[#6E6B64]">
                        {exp.period} · {exp.location}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#5A5750]">
                        {exp.description}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingExperience(isEditing ? null : exp)}
                        className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
                          isEditing
                            ? "bg-[#0B0B0B] text-[#F5F0E6]"
                            : "border border-[#0B0B0B]/15 bg-[#FFFFFF] text-[#0B0B0B] hover:border-[#455CE9] hover:text-[#455CE9]"
                        }`}
                      >
                        {isEditing ? "Editing" : "Edit"}
                      </button>
                      <button
                        type="button"
                        disabled={pendingKey === delKey}
                        onClick={() =>
                          setConfirmDialog({
                            title: `Delete "${exp.role} @ ${exp.company}"?`,
                            description:
                              "This experience entry will be permanently removed from your timeline.",
                            confirmLabel: "Delete Experience",
                            tone: "danger",
                            onConfirm: () =>
                              runAction(
                                delKey,
                                () => deleteExperienceAction(exp.id),
                                `Deleted ${exp.company} experience`,
                                () => {
                                  if (editingExperience?.id === exp.id) setEditingExperience(null);
                                }
                              ),
                          })
                        }
                        className="cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              key={editingExperience?.id ?? "new-exp"}
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const fd = new FormData(form);
                if (editingExperience) {
                  const id = editingExperience.id;
                  void runAction(
                    "exp-save",
                    () => updateExperienceAction(id, fd),
                    "Experience updated",
                    () => setEditingExperience(null)
                  );
                } else {
                  void runAction(
                    "exp-create",
                    () => createExperienceAction(fd),
                    "Experience added",
                    () => form.reset()
                  );
                }
              }}
              className="h-fit space-y-3.5 rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-xs lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
                  {editingExperience ? `Edit: ${editingExperience.company}` : "+ Add Experience"}
                </h3>
                {editingExperience && (
                  <button
                    type="button"
                    onClick={() => setEditingExperience(null)}
                    className="cursor-pointer font-mono text-[11px] text-[#5A5750] hover:text-[#0B0B0B] hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>
              <Field
                label="Company"
                name="company"
                defaultValue={editingExperience?.company ?? ""}
                required
              />
              <Field label="Role" name="role" defaultValue={editingExperience?.role ?? ""} required />
              <Field
                label="Period (e.g. 2024 — Present)"
                name="period"
                defaultValue={editingExperience?.period ?? ""}
                required
              />
              <Field
                label="Location"
                name="location"
                defaultValue={editingExperience?.location ?? "Remote"}
              />
              <TextAreaField
                label="Description"
                name="description"
                defaultValue={editingExperience?.description ?? ""}
                required
              />
              <TextAreaField
                label="Highlights (one per line)"
                name="highlights"
                defaultValue={editingExperience ? editingExperience.highlights.join("\n") : ""}
              />
              <Field
                label="Tech Used (comma separated)"
                name="techUsed"
                defaultValue={editingExperience ? editingExperience.techUsed.join(", ") : ""}
              />
              <Field
                label="Order"
                name="order"
                type="number"
                defaultValue={String(editingExperience?.order ?? experiences.length + 1)}
              />
              <div className="pt-2">
                <OsmoButton
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={pendingKey === "exp-create" || pendingKey === "exp-save"}
                  icon={
                    pendingKey === "exp-create" || pendingKey === "exp-save" ? "none" : "right"
                  }
                  startIcon={
                    pendingKey === "exp-create" || pendingKey === "exp-save" ? (
                      <Spinner className="h-3.5 w-3.5" />
                    ) : undefined
                  }
                  className="w-full"
                >
                  {editingExperience
                    ? pendingKey === "exp-save"
                      ? "Saving..."
                      : "Save Experience"
                    : pendingKey === "exp-create"
                      ? "Adding..."
                      : "Add Experience"}
                </OsmoButton>
              </div>
            </form>
          </div>
        )}

        {/* STACK TAB */}
        {tab === "stack" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid h-fit gap-3 sm:grid-cols-2 lg:col-span-7">
              {skills.map((s) => {
                const delKey = `skill-del-${s.id}`;
                const isEditing = editingSkill?.id === s.id;
                return (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border bg-[#FAF7F0] px-4 py-3.5 shadow-xs transition-colors ${
                      isEditing ? "border-[#455CE9] ring-2 ring-[#455CE9]/15" : "border-[#0B0B0B]/10"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {s.imageUrl ? (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#0B0B0B]/8 bg-[#FFFFFF] p-1.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={s.imageUrl}
                            alt={s.name}
                            className="h-6 w-6 object-contain"
                          />
                        </span>
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#0B0B0B]/8 bg-[#FFFFFF] font-mono text-xs font-bold text-[#455CE9]">
                          {s.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[#0B0B0B]">
                          {s.name}
                        </div>
                        <div className="truncate font-mono text-[11px] text-[#6E6B64]">
                          {s.category} · {s.proficiency}
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingSkill(isEditing ? null : s)}
                        className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                          isEditing
                            ? "bg-[#0B0B0B] text-[#F5F0E6]"
                            : "border border-[#0B0B0B]/15 bg-[#FFFFFF] text-[#0B0B0B] hover:border-[#455CE9] hover:text-[#455CE9]"
                        }`}
                      >
                        {isEditing ? "Editing" : "Edit"}
                      </button>
                      <button
                        type="button"
                        disabled={pendingKey === delKey}
                        onClick={() =>
                          setConfirmDialog({
                            title: `Remove "${s.name}"?`,
                            description:
                              "This skill will be removed from your Tech Stack orbit and pills.",
                            confirmLabel: "Remove Skill",
                            tone: "danger",
                            onConfirm: () =>
                              runAction(
                                delKey,
                                () => deleteSkillAction(s.id),
                                `Removed "${s.name}"`,
                                () => {
                                  if (editingSkill?.id === s.id) setEditingSkill(null);
                                }
                              ),
                          })
                        }
                        className="cursor-pointer rounded-full px-2 py-1 font-mono text-[11px] text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              key={editingSkill?.id ?? "new-skill"}
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const fd = new FormData(form);
                if (editingSkill) {
                  const id = editingSkill.id;
                  void runAction(
                    "skill-save",
                    () => updateSkillAction(id, fd),
                    "Skill updated",
                    () => setEditingSkill(null)
                  );
                } else {
                  void runAction(
                    "skill-create",
                    () => createSkillAction(fd),
                    "Skill added to stack",
                    () => form.reset()
                  );
                }
              }}
              className="h-fit space-y-3.5 rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-xs lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
                  {editingSkill ? `Edit: ${editingSkill.name}` : "+ Add Skill"}
                </h3>
                {editingSkill && (
                  <button
                    type="button"
                    onClick={() => setEditingSkill(null)}
                    className="cursor-pointer font-mono text-[11px] text-[#5A5750] hover:text-[#0B0B0B] hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>
              <Field
                label="Tool / Skill Name"
                name="name"
                defaultValue={editingSkill?.name ?? ""}
                required
              />
              <Field
                label="Category (Languages / Frontend / Backend & Database / Tools & Design)"
                name="category"
                defaultValue={editingSkill?.category ?? "Frontend"}
              />
              <Field
                label="Proficiency"
                name="proficiency"
                defaultValue={editingSkill?.proficiency ?? "Core"}
              />
              <Field
                label="Icon Image URL (optional PNG/SVG)"
                name="imageUrl"
                defaultValue={editingSkill?.imageUrl ?? ""}
                placeholder="https://img.icons8.com/..."
              />
              <Field
                label="Order"
                name="order"
                type="number"
                defaultValue={String(editingSkill?.order ?? skills.length + 1)}
              />
              <div className="pt-2">
                <OsmoButton
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={pendingKey === "skill-create" || pendingKey === "skill-save"}
                  icon={
                    pendingKey === "skill-create" || pendingKey === "skill-save" ? "none" : "right"
                  }
                  startIcon={
                    pendingKey === "skill-create" || pendingKey === "skill-save" ? (
                      <Spinner className="h-3.5 w-3.5" />
                    ) : undefined
                  }
                  className="w-full"
                >
                  {editingSkill
                    ? pendingKey === "skill-save"
                      ? "Saving..."
                      : "Save Skill"
                    : pendingKey === "skill-create"
                      ? "Adding..."
                      : "Add Skill"}
                </OsmoButton>
              </div>
            </form>
          </div>
        )}

        {/* MESSAGES TAB */}
        {tab === "messages" && (
          <div className="space-y-3">
            {messages.length === 0 ? (
              <div className="rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-8 text-center font-mono text-xs text-[#6E6B64]">
                No contact messages yet.
              </div>
            ) : (
              messages.map((msg) => {
                const readKey = `msg-read-${msg.id}`;
                const delKey = `msg-del-${msg.id}`;
                const isUnread = msg.status === "UNREAD";
                return (
                  <div
                    key={msg.id}
                    className={`rounded-2xl border p-5 shadow-xs transition-colors ${
                      isUnread
                        ? "border-[#455CE9]/35 bg-[#FFFFFF]"
                        : "border-[#0B0B0B]/10 bg-[#FAF7F0]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="font-hero text-base font-bold text-[#0B0B0B]">
                          {msg.subject}
                        </span>
                        <span className="ml-2 font-mono text-xs text-[#5A5750]">
                          from {msg.name} ({msg.email})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                            isUnread
                              ? "bg-[#455CE9] text-[#F5F0E6]"
                              : "border border-[#0B0B0B]/12 bg-[#FFFFFF] text-[#6E6B64]"
                          }`}
                        >
                          {msg.status}
                        </span>
                        {msg.status !== "READ" && (
                          <button
                            type="button"
                            disabled={pendingKey === readKey}
                            onClick={() =>
                              void runAction(
                                readKey,
                                () => updateMessageStatusAction(msg.id, "READ"),
                                "Message marked as read"
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0B0B0B]/15 bg-[#FFFFFF] px-3 py-1 font-mono text-[11px] font-medium text-[#0B0B0B] transition-colors hover:border-[#455CE9] hover:text-[#455CE9] disabled:opacity-50"
                          >
                            {pendingKey === readKey && <Spinner className="h-3 w-3" />}
                            <span>Mark Read</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={pendingKey === delKey}
                          onClick={() =>
                            setConfirmDialog({
                              title: `Delete message from ${msg.name}?`,
                              description: `"${msg.subject}" will be permanently deleted from your inbox.`,
                              confirmLabel: "Delete Message",
                              tone: "danger",
                              onConfirm: () =>
                                runAction(
                                  delKey,
                                  () => deleteMessageAction(msg.id),
                                  "Message deleted"
                                ),
                            })
                          }
                          className="cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                        >
                          Del
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#5A5750]">
                      {msg.message}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ADMIN ACCESS TAB */}
        {tab === "access" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              {adminUsers.map((u) => {
                const toggleKey = `admin-toggle-${u.id}`;
                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-[#0B0B0B]/10 bg-[#FAF7F0] px-5 py-4 shadow-xs"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-mono text-sm font-semibold text-[#0B0B0B]">
                        {u.email}
                      </div>
                      {u.githubUsername && (
                        <div className="mt-0.5 font-mono text-xs text-[#6E6B64]">
                          GitHub: @{u.githubUsername}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={pendingKey === toggleKey}
                      onClick={() => {
                        if (u.active) {
                          setConfirmDialog({
                            title: `Disable admin access for ${u.email}?`,
                            description:
                              u.email.toLowerCase() === adminEmail.toLowerCase()
                                ? "Warning: this is your own account. Disabling it will lock you out until re-enabled in the database."
                                : "This user will no longer be able to sign in to the Admin Studio.",
                            confirmLabel: "Disable Access",
                            tone: "danger",
                            onConfirm: () =>
                              runAction(
                                toggleKey,
                                () => toggleAdminUserAction(u.id, false),
                                `Disabled ${u.email}`
                              ),
                          });
                        } else {
                          void runAction(
                            toggleKey,
                            () => toggleAdminUserAction(u.id, true),
                            `Activated ${u.email}`
                          );
                        }
                      }}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition-colors disabled:opacity-50 ${
                        u.active
                          ? "bg-[#455CE9] text-[#F5F0E6]"
                          : "border border-[#0B0B0B]/15 bg-[#FFFFFF] text-[#5A5750]"
                      }`}
                    >
                      {pendingKey === toggleKey && <Spinner className="h-3 w-3" />}
                      <span>{u.active ? "Active" : "Disabled"}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const fd = new FormData(form);
                void runAction(
                  "admin-add",
                  () => addAdminUserAction(fd),
                  "Admin user saved",
                  () => form.reset()
                );
              }}
              className="h-fit space-y-3.5 rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-xs lg:col-span-5"
            >
              <h3 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
                + Allow Admin Account
              </h3>
              <Field label="Google / GitHub Email" name="email" type="email" required />
              <Field label="GitHub Username (optional)" name="githubUsername" />
              <Field label="Name (optional)" name="name" />
              <div className="pt-2">
                <OsmoButton
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={pendingKey === "admin-add"}
                  icon={pendingKey === "admin-add" ? "none" : "right"}
                  startIcon={
                    pendingKey === "admin-add" ? (
                      <Spinner className="h-3.5 w-3.5" />
                    ) : undefined
                  }
                  className="w-full"
                >
                  {pendingKey === "admin-add" ? "Saving..." : "Save Admin User"}
                </OsmoButton>
              </div>
            </form>
          </div>
        )}

        {/* SECURITY AUDIT TAB */}
        {tab === "security" && (
          <div className="space-y-6">
            {/* Summary KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-5 shadow-xs">
                <p className="font-mono text-[11px] text-[#6E6B64] uppercase">Recent Page Views</p>
                <p className="font-hero mt-2 text-3xl font-bold text-[#0B0B0B]">
                  {visitorLogs.length}
                </p>
              </div>
              <div className="rounded-2xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-5 shadow-xs">
                <p className="font-mono text-[11px] text-[#6E6B64] uppercase">Unique Viewers</p>
                <p className="font-hero mt-2 text-3xl font-bold text-[#455CE9]">
                  {uniqueViewersCount}
                </p>
              </div>
              <div className="rounded-2xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-5 shadow-xs">
                <p className="font-mono text-[11px] text-[#6E6B64] uppercase">Security Events</p>
                <p className="font-hero mt-2 text-3xl font-bold text-[#0B0B0B]">
                  {securityEvents.length}
                </p>
              </div>
              <div className="rounded-2xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-5 shadow-xs">
                <p className="font-mono text-[11px] text-[#6E6B64] uppercase">Unresolved Hazards</p>
                <p
                  className={`font-hero mt-2 text-3xl font-bold ${
                    unresolvedHazards > 0 ? "text-red-600" : "text-emerald-600"
                  }`}
                >
                  {unresolvedHazards}
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Security Hazards Feed */}
              <div className="rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-xs lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
                    Security Hazards &amp; Blocked Probes
                  </h2>
                  {securityEvents.some((e) => e.resolved) && (
                    <button
                      type="button"
                      disabled={pendingKey === "sec-clear-resolved"}
                      onClick={() =>
                        setConfirmDialog({
                          title: "Clear all resolved security events?",
                          description:
                            "Resolved audit records will be permanently removed from the log.",
                          confirmLabel: "Clear Resolved",
                          tone: "danger",
                          onConfirm: () =>
                            runAction(
                              "sec-clear-resolved",
                              () => clearResolvedSecurityEventsAction(),
                              "Cleared resolved security events"
                            ),
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0B0B0B]/15 bg-[#FFFFFF] px-3 py-1 font-mono text-[11px] text-[#5A5750] transition-colors hover:border-red-500/40 hover:text-red-600 disabled:opacity-50"
                    >
                      {pendingKey === "sec-clear-resolved" && <Spinner className="h-3 w-3" />}
                      <span>Clear Resolved</span>
                    </button>
                  )}
                </div>

                <div className="mt-5 space-y-2.5">
                  {securityEvents.length === 0 ? (
                    <div className="rounded-2xl border border-[#0B0B0B]/8 bg-[#FFFFFF] p-6 text-center font-mono text-xs text-[#6E6B64]">
                      No security hazards recorded. Defenses are active.
                    </div>
                  ) : (
                    securityEvents.map((ev) => {
                      const resolveKey = `sec-res-${ev.id}`;
                      const delKey = `sec-del-${ev.id}`;
                      const sevStyle =
                        ev.severity === "HIGH"
                          ? "bg-red-600 text-[#F5F0E6]"
                          : ev.severity === "MEDIUM"
                            ? "bg-amber-500/20 text-amber-800 border border-amber-500/30"
                            : "bg-[#F5F0E6] text-[#5A5750] border border-[#0B0B0B]/12";

                      return (
                        <div
                          key={ev.id}
                          className={`rounded-2xl border p-4 transition-colors ${
                            ev.resolved
                              ? "border-[#0B0B0B]/8 bg-[#FFFFFF]/60 opacity-75"
                              : "border-[#0B0B0B]/12 bg-[#FFFFFF]"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${sevStyle}`}
                              >
                                {ev.severity}
                              </span>
                              <span className="rounded-full border border-[#0B0B0B]/12 bg-[#FAF7F0] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#0B0B0B]">
                                {ev.type}
                              </span>
                              <span className="font-mono text-[11px] text-[#6E6B64]">
                                {ev.ipMasked}
                                {ev.country ? ` · ${ev.country}` : ""} · {ev.path}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={pendingKey === resolveKey}
                                onClick={() =>
                                  void runAction(
                                    resolveKey,
                                    () => toggleSecurityEventResolvedAction(ev.id, !ev.resolved),
                                    ev.resolved ? "Hazard reopened" : "Hazard marked resolved"
                                  )
                                }
                                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium transition-colors disabled:opacity-50 ${
                                  ev.resolved
                                    ? "border border-[#0B0B0B]/15 bg-[#FAF7F0] text-[#5A5750]"
                                    : "bg-[#455CE9] text-[#F5F0E6]"
                                }`}
                              >
                                {pendingKey === resolveKey && <Spinner className="h-2.5 w-2.5" />}
                                <span>{ev.resolved ? "Resolved" : "Resolve"}</span>
                              </button>
                              <button
                                type="button"
                                disabled={pendingKey === delKey}
                                onClick={() =>
                                  setConfirmDialog({
                                    title: `Delete ${ev.type} event?`,
                                    description:
                                      "This security audit record will be permanently removed.",
                                    confirmLabel: "Delete Event",
                                    tone: "danger",
                                    onConfirm: () =>
                                      runAction(
                                        delKey,
                                        () => deleteSecurityEventAction(ev.id),
                                        "Security event deleted"
                                      ),
                                  })
                                }
                                className="cursor-pointer rounded-full px-2 py-1 font-mono text-[10px] text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                              >
                                Del
                              </button>
                            </div>
                          </div>

                          <p className="mt-2 text-xs text-[#0B0B0B]">{ev.details}</p>
                          <p className="mt-1 font-mono text-[10px] text-[#6E6B64]">
                            {new Date(ev.createdAt).toLocaleString()}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Recent Viewers Feed */}
              <div className="rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-xs lg:col-span-5">
                <h2 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
                  Recent Viewers
                </h2>

                <div className="mt-5 space-y-2.5">
                  {visitorLogs.length === 0 ? (
                    <div className="rounded-2xl border border-[#0B0B0B]/8 bg-[#FFFFFF] p-6 text-center font-mono text-xs text-[#6E6B64]">
                      No viewer visits logged yet.
                    </div>
                  ) : (
                    visitorLogs.map((v) => (
                      <div
                        key={v.id}
                        className="rounded-2xl border border-[#0B0B0B]/8 bg-[#FFFFFF] px-4 py-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-xs font-semibold text-[#0B0B0B]">
                            {v.path}
                          </span>
                          <span className="shrink-0 rounded-full border border-[#455CE9]/25 bg-[#455CE9]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#455CE9]">
                            {v.device}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#6E6B64]">
                          <span className="truncate">
                            ID {v.visitorId.slice(0, 8)}
                            {v.country ? ` · ${v.country}` : ""}
                            {v.referrer ? ` · from ${v.referrer}` : ""}
                          </span>
                          <span className="shrink-0">
                            {new Date(v.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <AdminConfirmModal
        dialog={confirmDialog}
        pending={confirmPending}
        onCancel={() => setConfirmDialog(null)}
        onConfirm={() => void handleConfirm()}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  placeholder,
  required,
  type = "text",
}: {
  label: string;
  name: string;
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block font-mono text-[11px] font-medium text-[#5A5750] uppercase">
        {label}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[#0B0B0B]/14 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0B0B0B] placeholder:text-[#6E6B64]/70 focus:border-[#455CE9] focus:ring-2 focus:ring-[#455CE9]/15 focus:outline-none"
      />
    </div>
  );
}

function TextAreaField({
  label,
  name,
  defaultValue,
  required,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block font-mono text-[11px] font-medium text-[#5A5750] uppercase">
        {label}
      </label>
      <textarea
        name={name}
        rows={3}
        required={required}
        defaultValue={defaultValue}
        className="w-full rounded-xl border border-[#0B0B0B]/14 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0B0B0B] placeholder:text-[#6E6B64]/70 focus:border-[#455CE9] focus:ring-2 focus:ring-[#455CE9]/15 focus:outline-none"
      />
    </div>
  );
}
