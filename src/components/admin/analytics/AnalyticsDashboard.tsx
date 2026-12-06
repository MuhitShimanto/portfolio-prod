import { Suspense } from "react";
import Link from "next/link";
import {
  buildAnalyticsHref,
  type AnalyticsFilters as FiltersType,
} from "@/lib/analytics-format";
import type { VisitorAnalyticsData } from "@/lib/visitor-analytics";
import { AnalyticsFilters } from "@/components/admin/analytics/AnalyticsFilters";
import { BreakdownCard } from "@/components/admin/analytics/BreakdownCard";
import { KpiCards } from "@/components/admin/analytics/KpiCards";
import { PageViewsTable } from "@/components/admin/analytics/PageViewsTable";
import { Pagination } from "@/components/admin/analytics/Pagination";
import { ViewsChart } from "@/components/admin/analytics/ViewsChart";
import { VisitorsTable } from "@/components/admin/analytics/VisitorsTable";

export function AnalyticsDashboard({
  data,
  filters,
}: {
  data: VisitorAnalyticsData;
  filters: FiltersType;
}) {
  const visitorsTabHref = buildAnalyticsHref(filters, {
    view: "visitors",
    visitor: undefined,
    page: 1,
  });
  const viewsTabHref = buildAnalyticsHref(filters, {
    view: "views",
    page: 1,
  });

  return (
    <main className="bg-saas-grid-light px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Heading + View Mode Switch */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-widest text-[#455CE9] uppercase">
              Viewer Intelligence
            </p>
            <h1 className="font-hero mt-1 text-2xl font-bold tracking-tight text-[#0B0B0B] sm:text-3xl">
              Visitor Analytics
            </h1>
            <p className="mt-1 font-mono text-xs text-[#5A5750]">
              Differentiated by IP address, device, browser, OS, and geolocation
              (GMT+6).
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#0B0B0B]/10 bg-[#FAF7F0] p-1">
            <Link
              href={visitorsTabHref}
              className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                filters.view === "visitors"
                  ? "bg-[#455CE9] font-semibold text-[#F5F0E6]"
                  : "text-[#5A5750] hover:text-[#0B0B0B]"
              }`}
            >
              Visitors (grouped by IP + device + browser)
            </Link>
            <Link
              href={viewsTabHref}
              className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                filters.view === "views"
                  ? "bg-[#455CE9] font-semibold text-[#F5F0E6]"
                  : "text-[#5A5750] hover:text-[#0B0B0B]"
              }`}
            >
              All page views
            </Link>
          </div>
        </div>

        {/* Filters */}
        <Suspense
          fallback={
            <div className="h-32 animate-pulse rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0]" />
          }
        >
          <AnalyticsFilters filters={filters} options={data.filterOptions} />
        </Suspense>

        {/* KPI Cards */}
        <KpiCards kpis={data.kpis} />

        {/* Time Series Chart */}
        <ViewsChart buckets={data.timeSeries} />

        {/* Breakdown Grid */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <BreakdownCard
            title="Devices"
            items={data.breakdowns.devices}
            filters={filters}
          />
          <BreakdownCard
            title="Browsers"
            items={data.breakdowns.browsers}
            filters={filters}
          />
          <BreakdownCard
            title="Operating Systems"
            items={data.breakdowns.oses}
            filters={filters}
          />
          <BreakdownCard
            title="Countries"
            items={data.breakdowns.countries}
            filters={filters}
            isCountry
          />
          <BreakdownCard
            title="Top Pages"
            items={data.breakdowns.paths}
            filters={filters}
          />
          <BreakdownCard
            title="Referrers"
            items={data.breakdowns.referrers}
            filters={filters}
          />
        </div>

        {/* Paginated Table */}
        <section className="rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
              {filters.view === "visitors"
                ? "Unique Viewers"
                : filters.visitor
                  ? `Activity for Visitor ${filters.visitor.slice(0, 10)}…`
                  : "Page View Log"}
            </h2>
            <span className="font-mono text-[11px] text-[#6E6B64]">
              {data.totalItems}{" "}
              {filters.view === "visitors" ? "visitors" : "views"} matched
            </span>
          </div>

          {filters.view === "visitors" ? (
            <VisitorsTable visitors={data.visitors} filters={filters} />
          ) : (
            <PageViewsTable views={data.pageViews} />
          )}

          <Pagination filters={filters} totalItems={data.totalItems} />
        </section>
      </div>
    </main>
  );
}
