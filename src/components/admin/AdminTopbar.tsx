"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { getAdminTabLabel, resolveAdminTab } from "@/components/admin/admin-tabs";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AdminTopbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isAnalytics = pathname.startsWith("/admin/analytics");
  const sectionLabel = isAnalytics
    ? "Visitor Analytics"
    : getAdminTabLabel(resolveAdminTab(searchParams.get("tab")));

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#0B0B0B]/10 bg-[#FAF7F0]/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="size-8 rounded-lg border border-[#0B0B0B]/10 bg-[#FFFFFF] text-[#0B0B0B] hover:border-[#455CE9]/40 hover:bg-[#FFFFFF] hover:text-[#455CE9]" />
        <Separator orientation="vertical" className="h-5 bg-[#0B0B0B]/12" />
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 font-mono text-xs">
          <Link
            href="/admin?tab=layout"
            className="text-[#6E6B64] transition-colors hover:text-[#0B0B0B]"
          >
            Studio
          </Link>
          <span className="text-[#6E6B64]">/</span>
          <span className="truncate font-semibold text-[#0B0B0B]">{sectionLabel}</span>
        </nav>
      </div>

      <div className="hidden items-center gap-2 sm:flex">
        {!isAnalytics && (
          <Link
            href="/admin/analytics"
            className="rounded-full border border-[#0B0B0B]/12 bg-[#FFFFFF] px-3 py-1 font-mono text-[11px] font-medium text-[#5A5750] transition-colors hover:border-[#455CE9]/40 hover:text-[#455CE9]"
          >
            Viewer Analytics
          </Link>
        )}
      </div>
    </header>
  );
}

export function AdminTopbarFallback() {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b border-[#0B0B0B]/10 bg-[#FAF7F0]/90 px-4 backdrop-blur-md sm:px-6">
      <SidebarTrigger className="size-8 rounded-lg border border-[#0B0B0B]/10 bg-[#FFFFFF] text-[#0B0B0B]" />
      <Separator orientation="vertical" className="h-5 bg-[#0B0B0B]/12" />
      <span className="font-mono text-xs font-semibold text-[#0B0B0B]">Studio</span>
    </header>
  );
}
