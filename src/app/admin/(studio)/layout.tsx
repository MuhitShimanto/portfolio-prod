import { Suspense } from "react";
import { AdminSidebarSkeleton } from "@/components/admin/AdminSidebar";
import { AdminSidebarLoader } from "@/components/admin/AdminSidebarLoader";
import { AdminTopbar, AdminTopbarFallback } from "@/components/admin/AdminTopbar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function AdminStudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen>
      <Suspense fallback={<AdminSidebarSkeleton />}>
        <AdminSidebarLoader />
      </Suspense>
      <SidebarInset className="min-h-screen bg-[#F5F0E6] text-[#0B0B0B]">
        <Suspense fallback={<AdminTopbarFallback />}>
          <AdminTopbar />
        </Suspense>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
