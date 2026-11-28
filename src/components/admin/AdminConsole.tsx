"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import type {
  AdminUser,
  ContactMessage,
  Experience,
  NavItem,
  Project,
  SiteProfile,
  Skill,
} from "@prisma/client";
import {
  addAdminUserAction,
  createExperienceAction,
  createNavItemAction,
  createProjectAction,
  createSkillAction,
  deleteExperienceAction,
  deleteMessageAction,
  deleteNavItemAction,
  deleteProjectAction,
  deleteSkillAction,
  signOutAction,
  toggleAdminUserAction,
  toggleNavItemAction,
  toggleProjectFlagAction,
  updateMessageStatusAction,
  updateProfileAction,
  updateSectionTogglesAction,
} from "@/app/admin/actions";
import { PixelArrowUpRight, PixelCorners, PixelTerminal } from "@/components/PixelIcons";

type TabId = "layout" | "profile" | "projects" | "experience" | "stack" | "messages" | "access";

interface AdminConsoleProps {
  adminEmail: string;
  profile: SiteProfile;
  navItems: NavItem[];
  projects: Project[];
  experiences: Experience[];
  skills: Skill[];
  messages: ContactMessage[];
  adminUsers: AdminUser[];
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
  skills,
  messages,
  adminUsers,
}: AdminConsoleProps) {
  const [tab, setTab] = useState<TabId>("layout");
  const [isPending, startTransition] = useTransition();

  const unreadCount = messages.filter((m) => m.status === "UNREAD").length;

  const tabs: { id: TabId; label: string }[] = [
    { id: "layout", label: "Layout & Nav" },
    { id: "profile", label: "Profile & Hero" },
    { id: "projects", label: `Projects (${projects.length})` },
    { id: "experience", label: `Experience (${experiences.length})` },
    { id: "stack", label: `Stack (${skills.length})` },
    { id: "messages", label: unreadCount > 0 ? `Messages (${unreadCount} new)` : "Messages" },
    { id: "access", label: "Admin Access" },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F0E6]">
      {/* Top Bar */}
      <header className="border-b border-[#F5F0E6]/10 bg-[#121212]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center border border-[#F5F0E6]/15 bg-[#0B0B0B]">
              <PixelTerminal className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-xs tracking-wider uppercase">
              Portfolio // Admin
            </span>
            <span className="hidden font-mono text-[11px] text-[#6E6B64] sm:inline">
              ({adminEmail})
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 border border-[#F5F0E6]/15 bg-[#0B0B0B] px-3 py-1.5 font-mono text-xs text-[#F5F0E6] hover:border-[#F5F0E6]/35"
            >
              View Site
              <PixelArrowUpRight className="h-3 w-3" />
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className="border border-[#F5F0E6]/10 px-3 py-1.5 font-mono text-xs text-[#A3A098] hover:text-[#F5F0E6]"
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#F5F0E6]/10 pb-4">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-md px-3.5 py-1.5 font-mono text-xs transition-colors ${
                tab === t.id
                  ? "bg-[#F5F0E6] font-semibold text-[#0B0B0B]"
                  : "border border-[#F5F0E6]/10 bg-[#121212] text-[#A3A098] hover:text-[#F5F0E6]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* LAYOUT & NAV TAB */}
        {tab === "layout" && (
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {/* Section Visibility */}
            <form
              action={(fd) => startTransition(() => updateSectionTogglesAction(fd))}
              className="relative border border-[#F5F0E6]/10 bg-[#121212] p-6"
            >
              <PixelCorners />
              <h2 className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
                Section &amp; Feature Visibility
              </h2>
              <div className="mt-5 space-y-3">
                {SECTION_TOGGLES.map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between border border-[#F5F0E6]/8 bg-[#0B0B0B] px-3.5 py-2.5"
                  >
                    <span className="text-sm text-[#F5F0E6]">{item.label}</span>
                    <input
                      type="checkbox"
                      name={item.key}
                      defaultChecked={Boolean(profile[item.key])}
                      className="h-4 w-4 accent-[#F5F0E6]"
                    />
                  </label>
                ))}
              </div>
              <button
                type="submit"
                disabled={isPending}
                className="mt-5 rounded-md bg-[#F5F0E6] px-4 py-2 text-xs font-semibold text-[#0B0B0B] disabled:opacity-50"
              >
                {isPending ? "Saving..." : "Save Visibility"}
              </button>
            </form>

            {/* Navigation Items */}
            <div className="relative border border-[#F5F0E6]/10 bg-[#121212] p-6">
              <PixelCorners />
              <h2 className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
                Navbar Links
              </h2>

              <div className="mt-4 space-y-2.5">
                {navItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between border border-[#F5F0E6]/8 bg-[#0B0B0B] px-3.5 py-2.5"
                  >
                    <div>
                      <span className="text-sm font-medium text-[#F5F0E6]">{item.label}</span>
                      <span className="ml-2 font-mono text-xs text-[#6E6B64]">
                        {item.href} (#{item.order})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          startTransition(() => toggleNavItemAction(item.id, !item.visible))
                        }
                        className={`px-2.5 py-1 font-mono text-[11px] ${
                          item.visible
                            ? "bg-[#F5F0E6] text-[#0B0B0B]"
                            : "border border-[#F5F0E6]/15 text-[#6E6B64]"
                        }`}
                      >
                        {item.visible ? "Shown" : "Hidden"}
                      </button>
                      <button
                        type="button"
                        onClick={() => startTransition(() => deleteNavItemAction(item.id))}
                        className="px-2 py-1 font-mono text-[11px] text-red-400 hover:underline"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form
                action={(fd) => startTransition(() => createNavItemAction(fd))}
                className="mt-6 grid gap-2.5 border-t border-[#F5F0E6]/10 pt-5 sm:grid-cols-3"
              >
                <input
                  required
                  name="label"
                  placeholder="Label (e.g. Blog)"
                  className="border border-[#F5F0E6]/12 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F0E6]"
                />
                <input
                  required
                  name="href"
                  placeholder="#section or https://..."
                  className="border border-[#F5F0E6]/12 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F0E6]"
                />
                <input
                  name="order"
                  type="number"
                  defaultValue={navItems.length + 1}
                  className="border border-[#F5F0E6]/12 bg-[#0B0B0B] px-3 py-2 text-xs text-[#F5F0E6]"
                />
                <label className="flex items-center gap-2 font-mono text-xs text-[#A3A098] sm:col-span-2">
                  <input type="checkbox" name="isExternal" className="accent-[#F5F0E6]" />
                  External link
                </label>
                <button
                  type="submit"
                  className="rounded-md bg-[#F5F0E6] px-3 py-2 text-xs font-semibold text-[#0B0B0B]"
                >
                  + Add Link
                </button>
              </form>
            </div>
          </div>
        )}

        {/* PROFILE & HERO TAB */}
        {tab === "profile" && (
          <form
            action={(fd) => startTransition(() => updateProfileAction(fd))}
            className="relative mt-8 space-y-4 border border-[#F5F0E6]/10 bg-[#121212] p-6"
          >
            <PixelCorners />
            <h2 className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
              Profile &amp; Hero Content
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" name="name" defaultValue={profile.name} />
              <Field label="Role Title" name="roleTitle" defaultValue={profile.roleTitle} />
              <Field label="Location" name="location" defaultValue={profile.location} />
              <Field label="Email" name="email" defaultValue={profile.email} />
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
            </div>

            <Field label="Hero Headline" name="headline" defaultValue={profile.headline} />
            <TextAreaField
              label="Hero Subheadline"
              name="subheadline"
              defaultValue={profile.subheadline}
            />
            <TextAreaField label="Bio" name="bio" defaultValue={profile.bio} />
            <TextAreaField
              label="Hero Metrics (JSON array of {label, value})"
              name="metrics"
              defaultValue={JSON.stringify(profile.metrics, null, 2)}
            />

            <button
              type="submit"
              disabled={isPending}
              className="rounded-md bg-[#F5F0E6] px-5 py-2 text-xs font-semibold text-[#0B0B0B]"
            >
              {isPending ? "Saving..." : "Save Profile"}
            </button>
          </form>
        )}

        {/* PROJECTS TAB */}
        {tab === "projects" && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-3 border border-[#F5F0E6]/10 bg-[#121212] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#F5F0E6]">{p.title}</span>
                      <span className="font-mono text-[11px] text-[#6E6B64]">/{p.slug}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#A3A098]">{p.tagline}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        startTransition(() =>
                          toggleProjectFlagAction(p.id, "published", !p.published)
                        )
                      }
                      className={`px-2.5 py-1 font-mono text-[11px] ${
                        p.published
                          ? "bg-[#F5F0E6] text-[#0B0B0B]"
                          : "border border-[#F5F0E6]/15 text-[#6E6B64]"
                      }`}
                    >
                      {p.published ? "Published" : "Draft"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        startTransition(() =>
                          toggleProjectFlagAction(p.id, "featured", !p.featured)
                        )
                      }
                      className={`px-2.5 py-1 font-mono text-[11px] ${
                        p.featured
                          ? "border border-[#F5F0E6] text-[#F5F0E6]"
                          : "border border-[#F5F0E6]/10 text-[#6E6B64]"
                      }`}
                    >
                      Featured
                    </button>
                    <button
                      type="button"
                      onClick={() => startTransition(() => deleteProjectAction(p.id))}
                      className="px-2 py-1 font-mono text-[11px] text-red-400 hover:underline"
                    >
                      Del
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              action={(fd) => startTransition(() => createProjectAction(fd))}
              className="space-y-3 border border-[#F5F0E6]/10 bg-[#121212] p-5 lg:col-span-5"
            >
              <h3 className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
                + New Project
              </h3>
              <Field label="Title" name="title" required />
              <Field label="Slug (optional)" name="slug" />
              <Field label="Category (SaaS / Full-Stack / Frontend / Open Source)" name="category" defaultValue="SaaS" />
              <Field label="Tagline" name="tagline" required />
              <TextAreaField label="Description" name="description" required />
              <Field label="Tech Stack (comma separated)" name="techStack" defaultValue="Next.js, TypeScript, PostgreSQL" />
              <TextAreaField label="Highlights (one per line)" name="highlights" />
              <Field label="Metrics Badge (e.g. 12k+ MAU)" name="metricsBadge" />
              <Field label="Live URL" name="liveUrl" />
              <Field label="Repo URL" name="repoUrl" />
              <div className="flex gap-4 pt-1 font-mono text-xs">
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="published" defaultChecked className="accent-[#F5F0E6]" />
                  Published
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="featured" className="accent-[#F5F0E6]" />
                  Featured
                </label>
              </div>
              <button
                type="submit"
                className="w-full rounded-md bg-[#F5F0E6] py-2 text-xs font-semibold text-[#0B0B0B]"
              >
                Create Project
              </button>
            </form>
          </div>
        )}

        {/* EXPERIENCE TAB */}
        {tab === "experience" && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              {experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-start justify-between border border-[#F5F0E6]/10 bg-[#121212] p-4"
                >
                  <div>
                    <div className="font-semibold text-[#F5F0E6]">
                      {exp.role} @ {exp.company}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-[#6E6B64]">
                      {exp.period} · {exp.location}
                    </div>
                    <p className="mt-2 text-xs text-[#A3A098]">{exp.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startTransition(() => deleteExperienceAction(exp.id))}
                    className="font-mono text-[11px] text-red-400 hover:underline"
                  >
                    Del
                  </button>
                </div>
              ))}
            </div>

            <form
              action={(fd) => startTransition(() => createExperienceAction(fd))}
              className="space-y-3 border border-[#F5F0E6]/10 bg-[#121212] p-5 lg:col-span-5"
            >
              <h3 className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
                + Add Experience
              </h3>
              <Field label="Company" name="company" required />
              <Field label="Role" name="role" required />
              <Field label="Period (e.g. 2024 — Present)" name="period" required />
              <Field label="Location" name="location" defaultValue="Remote" />
              <TextAreaField label="Description" name="description" required />
              <TextAreaField label="Highlights (one per line)" name="highlights" />
              <Field label="Tech Used (comma separated)" name="techUsed" />
              <button
                type="submit"
                className="w-full rounded-md bg-[#F5F0E6] py-2 text-xs font-semibold text-[#0B0B0B]"
              >
                Add Experience
              </button>
            </form>
          </div>
        )}

        {/* STACK TAB */}
        {tab === "stack" && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-7">
              {skills.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between border border-[#F5F0E6]/10 bg-[#121212] px-4 py-3"
                >
                  <div>
                    <div className="text-sm font-medium text-[#F5F0E6]">{s.name}</div>
                    <div className="font-mono text-[11px] text-[#6E6B64]">
                      {s.category} · {s.proficiency}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startTransition(() => deleteSkillAction(s.id))}
                    className="font-mono text-[11px] text-red-400 hover:underline"
                  >
                    Del
                  </button>
                </div>
              ))}
            </div>

            <form
              action={(fd) => startTransition(() => createSkillAction(fd))}
              className="space-y-3 border border-[#F5F0E6]/10 bg-[#121212] p-5 lg:col-span-5"
            >
              <h3 className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
                + Add Skill
              </h3>
              <Field label="Tool / Skill Name" name="name" required />
              <Field
                label="Category (Frontend / Backend / Database & Cloud / Tools & Motion)"
                name="category"
                defaultValue="Frontend"
              />
              <Field label="Proficiency" name="proficiency" defaultValue="Core" />
              <button
                type="submit"
                className="w-full rounded-md bg-[#F5F0E6] py-2 text-xs font-semibold text-[#0B0B0B]"
              >
                Add Skill
              </button>
            </form>
          </div>
        )}

        {/* MESSAGES TAB */}
        {tab === "messages" && (
          <div className="mt-8 space-y-3">
            {messages.length === 0 ? (
              <p className="border border-[#F5F0E6]/10 bg-[#121212] p-6 font-mono text-xs text-[#6E6B64]">
                No contact messages yet.
              </p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className="border border-[#F5F0E6]/10 bg-[#121212] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-[#F5F0E6]">{msg.subject}</span>
                      <span className="ml-2 font-mono text-xs text-[#A3A098]">
                        from {msg.name} ({msg.email})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="border border-[#F5F0E6]/15 px-2 py-0.5 font-mono text-[10px]">
                        {msg.status}
                      </span>
                      {msg.status !== "READ" && (
                        <button
                          type="button"
                          onClick={() =>
                            startTransition(() => updateMessageStatusAction(msg.id, "READ"))
                          }
                          className="font-mono text-[11px] text-[#F5F0E6] hover:underline"
                        >
                          Mark Read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => startTransition(() => deleteMessageAction(msg.id))}
                        className="font-mono text-[11px] text-red-400 hover:underline"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-[#A3A098]">{msg.message}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* ADMIN ACCESS TAB */}
        {tab === "access" && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-7">
              {adminUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between border border-[#F5F0E6]/10 bg-[#121212] px-4 py-3"
                >
                  <div>
                    <div className="font-mono text-sm text-[#F5F0E6]">{u.email}</div>
                    {u.githubUsername && (
                      <div className="font-mono text-xs text-[#6E6B64]">
                        GitHub: @{u.githubUsername}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      startTransition(() => toggleAdminUserAction(u.id, !u.active))
                    }
                    className={`px-2.5 py-1 font-mono text-[11px] ${
                      u.active
                        ? "bg-[#F5F0E6] text-[#0B0B0B]"
                        : "border border-[#F5F0E6]/15 text-[#6E6B64]"
                    }`}
                  >
                    {u.active ? "Active" : "Disabled"}
                  </button>
                </div>
              ))}
            </div>

            <form
              action={(fd) => startTransition(() => addAdminUserAction(fd))}
              className="space-y-3 border border-[#F5F0E6]/10 bg-[#121212] p-5 lg:col-span-5"
            >
              <h3 className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
                + Allow Admin Account
              </h3>
              <Field label="Google / GitHub Email" name="email" type="email" required />
              <Field label="GitHub Username (optional)" name="githubUsername" />
              <Field label="Name (optional)" name="name" />
              <button
                type="submit"
                className="w-full rounded-md bg-[#F5F0E6] py-2 text-xs font-semibold text-[#0B0B0B]"
              >
                Save Admin User
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  required,
  type = "text",
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1 block font-mono text-[11px] text-[#A3A098] uppercase">{label}</label>
      <input
        type={type}
        name={name}
        required={required}
        defaultValue={defaultValue}
        className="w-full border border-[#F5F0E6]/12 bg-[#0B0B0B] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#F5F0E6]/35 focus:outline-none"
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
      <label className="mb-1 block font-mono text-[11px] text-[#A3A098] uppercase">{label}</label>
      <textarea
        name={name}
        rows={3}
        required={required}
        defaultValue={defaultValue}
        className="w-full border border-[#F5F0E6]/12 bg-[#0B0B0B] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#F5F0E6]/35 focus:outline-none"
      />
    </div>
  );
}
