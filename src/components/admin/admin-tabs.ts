export type TabId =
  | "layout"
  | "profile"
  | "projects"
  | "education"
  | "experience"
  | "stack"
  | "messages"
  | "access"
  | "security";

export interface AdminTabMeta {
  id: TabId;
  label: string;
}

export const ADMIN_TABS: readonly AdminTabMeta[] = [
  { id: "layout", label: "Layout & Nav" },
  { id: "profile", label: "Profile & Hero" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Tech Stack" },
  { id: "messages", label: "Messages" },
  { id: "security", label: "Security Audit" },
  { id: "access", label: "Admin Access" },
] as const;

export function resolveAdminTab(value?: string | null): TabId {
  if (value && ADMIN_TABS.some((t) => t.id === value)) {
    return value as TabId;
  }
  return "layout";
}

export function getAdminTabLabel(id: TabId): string {
  return ADMIN_TABS.find((t) => t.id === id)?.label ?? "Layout & Nav";
}
