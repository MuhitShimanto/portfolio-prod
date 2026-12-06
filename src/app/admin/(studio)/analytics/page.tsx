import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-guard";
import {
  getVisitorAnalytics,
  parseAnalyticsFilters,
} from "@/lib/visitor-analytics";
import { AnalyticsDashboard } from "@/components/admin/analytics/AnalyticsDashboard";

export const metadata: Metadata = {
  title: "Visitor Analytics",
};

async function AnalyticsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [, rawParams] = await Promise.all([requireAdmin(), searchParams]);
  const filters = parseAnalyticsFilters(rawParams);
  const data = await getVisitorAnalytics(filters);

  return <AnalyticsDashboard data={data} filters={filters} />;
}

function AnalyticsSkeleton() {
  return (
    <main className="bg-saas-grid-light px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="h-14 w-64 animate-pulse rounded-2xl bg-[#FAF7F0]" />
        <div className="h-32 animate-pulse rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0]"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0]" />
      </div>
    </main>
  );
}

export default function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<AnalyticsSkeleton />}>
      <AnalyticsContent searchParams={searchParams} />
    </Suspense>
  );
}
