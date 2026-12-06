"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  KeyRound,
  Layers,
  LayoutGrid,
  LogOut,
  Mail,
  ShieldAlert,
  User,
} from "lucide-react";
import { signOutAction } from "@/app/admin/actions";
import { resolveAdminTab, type TabId } from "@/components/admin/admin-tabs";
import { AdminConfirmModal, Spinner } from "@/components/admin/AdminDialogs";
import { PixelTerminal } from "@/components/PixelIcons";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

export interface AdminSidebarCounts {
  projects: number;
  education: number;
  experience: number;
  skills: number;
  messagesTotal: number;
  messagesUnread: number;
  securityTotal: number;
  securityUnresolved: number;
  views24h: number;
}

interface AdminSidebarProps {
  email: string;
  counts: AdminSidebarCounts;
}

interface SidebarNavItem {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive: boolean;
  badge?: number;
  badgeTone?: "default" | "accent" | "danger";
}

export function AdminSidebar({ email, counts }: AdminSidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { setOpenMobile } = useSidebar();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isStudioHome = pathname === "/admin";
  const isAnalytics = pathname.startsWith("/admin/analytics");
  const activeTab: TabId | null = isStudioHome
    ? resolveAdminTab(searchParams.get("tab"))
    : null;

  const contentItems: SidebarNavItem[] = [
    {
      id: "layout",
      label: "Layout & Nav",
      href: "/admin?tab=layout",
      icon: LayoutGrid,
      isActive: activeTab === "layout",
    },
    {
      id: "profile",
      label: "Profile & Hero",
      href: "/admin?tab=profile",
      icon: User,
      isActive: activeTab === "profile",
    },
    {
      id: "projects",
      label: "Projects",
      href: "/admin?tab=projects",
      icon: FolderKanban,
      isActive: activeTab === "projects",
      badge: counts.projects,
    },
    {
      id: "education",
      label: "Education",
      href: "/admin?tab=education",
      icon: GraduationCap,
      isActive: activeTab === "education",
      badge: counts.education,
    },
    {
      id: "experience",
      label: "Experience",
      href: "/admin?tab=experience",
      icon: Briefcase,
      isActive: activeTab === "experience",
      badge: counts.experience,
    },
    {
      id: "stack",
      label: "Tech Stack",
      href: "/admin?tab=stack",
      icon: Layers,
      isActive: activeTab === "stack",
      badge: counts.skills,
    },
  ];

  const insightItems: SidebarNavItem[] = [
    {
      id: "messages",
      label: "Messages",
      href: "/admin?tab=messages",
      icon: Mail,
      isActive: activeTab === "messages",
      badge: counts.messagesUnread > 0 ? counts.messagesUnread : counts.messagesTotal,
      badgeTone: counts.messagesUnread > 0 ? "accent" : "default",
    },
    {
      id: "analytics",
      label: "Visitor Analytics",
      href: "/admin/analytics",
      icon: BarChart3,
      isActive: isAnalytics,
      badge: counts.views24h,
    },
  ];

  const systemItems: SidebarNavItem[] = [
    {
      id: "security",
      label: "Security Audit",
      href: "/admin?tab=security",
      icon: ShieldAlert,
      isActive: activeTab === "security",
      badge:
        counts.securityUnresolved > 0
          ? counts.securityUnresolved
          : counts.securityTotal,
      badgeTone: counts.securityUnresolved > 0 ? "danger" : "default",
    },
    {
      id: "access",
      label: "Admin Access",
      href: "/admin?tab=access",
      icon: KeyRound,
      isActive: activeTab === "access",
    },
  ];

  const renderGroup = (label: string, items: SidebarNavItem[]) => (
    <SidebarGroup>
      <SidebarGroupLabel className="font-mono text-[10px] font-semibold tracking-widest text-[#6E6B64] uppercase">
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const Icon = item.icon;
            const badgeClass = item.isActive
              ? "bg-[#F5F0E6]/20 text-[#F5F0E6]"
              : item.badgeTone === "accent"
                ? "bg-[#455CE9] text-[#F5F0E6]"
                : item.badgeTone === "danger"
                  ? "bg-red-600 text-[#F5F0E6]"
                  : "bg-[#171717] text-[#A3A098]";

            return (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  asChild
                  isActive={item.isActive}
                  tooltip={item.label}
                  className="rounded-xl text-[#A3A098] transition-colors hover:bg-[#171717] hover:text-[#F5F0E6] data-[active=true]:bg-[#455CE9] data-[active=true]:font-semibold data-[active=true]:text-[#F5F0E6]"
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpenMobile(false)}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
                {typeof item.badge === "number" && (
                  <SidebarMenuBadge
                    className={`rounded-full px-1.5 font-mono text-[10px] ${badgeClass}`}
                  >
                    {item.badge}
                  </SidebarMenuBadge>
                )}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOutAction();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <>
      <Sidebar
        collapsible="icon"
        className="border-r border-[#F5F0E6]/10 bg-[#0B0B0B] text-[#A3A098]"
      >
        <SidebarHeader className="border-b border-[#F5F0E6]/10 px-3 py-3.5">
          <Link
            href="/admin?tab=layout"
            onClick={() => setOpenMobile(false)}
            className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#F5F0E6]/15 bg-[#121212] text-[#455CE9]">
              <PixelTerminal className="h-4 w-4" />
            </span>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <div className="flex items-center gap-2">
                <span className="font-hero truncate text-sm font-bold tracking-tight text-[#F5F0E6]">
                  Portfolio Studio
                </span>
                <span className="rounded-full border border-[#F5F0E6]/15 bg-[#171717] px-2 py-0.5 font-mono text-[9px] tracking-wider text-[#A3A098] uppercase">
                  Admin
                </span>
              </div>
              <p className="truncate font-mono text-[10px] text-[#6E6B64]">
                Control Center
              </p>
            </div>
          </Link>
        </SidebarHeader>

        <SidebarContent className="bg-pixel-grid px-1 py-2">
          {renderGroup("Content", contentItems)}
          <SidebarSeparator className="bg-[#F5F0E6]/8" />
          {renderGroup("Inbox & Insights", insightItems)}
          <SidebarSeparator className="bg-[#F5F0E6]/8" />
          {renderGroup("System", systemItems)}
        </SidebarContent>

        <SidebarFooter className="border-t border-[#F5F0E6]/10 bg-[#0B0B0B] p-2.5">
          <div className="px-2 py-1 group-data-[collapsible=icon]:hidden">
            <p className="font-mono text-[10px] tracking-wider text-[#6E6B64] uppercase">
              Signed in
            </p>
            <p className="truncate font-mono text-xs text-[#F5F0E6]">{email}</p>
          </div>

          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip="View Live Site"
                className="rounded-xl text-[#A3A098] hover:bg-[#171717] hover:text-[#F5F0E6]"
              >
                <a href="/" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                  <span>View Live Site</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                tooltip="Sign Out"
                disabled={signingOut}
                onClick={() => setConfirmOpen(true)}
                className="cursor-pointer rounded-xl text-[#A3A098] hover:bg-red-500/10 hover:text-red-400"
              >
                {signingOut ? (
                  <Spinner className="h-4 w-4" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                <span>Sign Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      <AdminConfirmModal
        dialog={
          confirmOpen
            ? {
                title: "Sign out of Admin Studio?",
                description:
                  "You will need to authenticate again with Google or GitHub OAuth to manage your portfolio.",
                confirmLabel: "Sign Out",
                tone: "primary",
                onConfirm: handleSignOut,
              }
            : null
        }
        pending={signingOut}
        onCancel={() => {
          if (!signingOut) setConfirmOpen(false);
        }}
        onConfirm={() => void handleSignOut()}
      />
    </>
  );
}

export function AdminSidebarSkeleton() {
  const widths = ["w-3/4", "w-2/3", "w-4/5", "w-3/5", "w-3/4", "w-2/3"];
  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-[#F5F0E6]/10 bg-[#0B0B0B] text-[#A3A098]"
    >
      <SidebarHeader className="border-b border-[#F5F0E6]/10 px-3 py-3.5">
        <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#F5F0E6]/15 bg-[#121212] text-[#455CE9]">
            <PixelTerminal className="h-4 w-4" />
          </span>
          <div className="min-w-0 space-y-1.5 group-data-[collapsible=icon]:hidden">
            <Skeleton className="h-3.5 w-28 bg-[#171717]" />
            <Skeleton className="h-2.5 w-16 bg-[#171717]" />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        <div className="space-y-2.5">
          {widths.map((w, idx) => (
            <div key={idx} className="flex items-center gap-2 px-2 py-1.5">
              <Skeleton className="h-4 w-4 shrink-0 rounded-sm bg-[#171717]" />
              <Skeleton className={`h-3.5 ${w} bg-[#171717] group-data-[collapsible=icon]:hidden`} />
            </div>
          ))}
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
