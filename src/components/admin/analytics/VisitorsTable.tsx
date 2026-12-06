import Link from "next/link";
import { Bot, Monitor, Smartphone, Tablet } from "lucide-react";
import {
  buildAnalyticsHref,
  countryCodeToFlag,
  formatCountryLabel,
  formatDhakaDateTime,
  type AnalyticsFilters,
} from "@/lib/analytics-format";
import type { VisitorGroupRow } from "@/lib/visitor-analytics";

export function DeviceBadge({ device }: { device: string }) {
  const Icon =
    device === "Mobile"
      ? Smartphone
      : device === "Tablet"
        ? Tablet
        : device === "Bot"
          ? Bot
          : Monitor;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#455CE9]/25 bg-[#455CE9]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#455CE9]">
      <Icon className="h-3 w-3" />
      <span>{device}</span>
    </span>
  );
}

export function formatLocationLine(row: {
  city: string | null;
  region: string | null;
  country: string | null;
}): string {
  const parts: string[] = [];
  if (row.city) parts.push(row.city);
  if (row.region && row.region !== row.city) parts.push(row.region);
  const countryName = row.country ? formatCountryLabel(row.country) : null;
  if (countryName && countryName !== "Unknown") parts.push(countryName);
  return parts.length > 0 ? parts.join(", ") : "Local / Unknown";
}

export function VisitorsTable({
  visitors,
  filters,
}: {
  visitors: VisitorGroupRow[];
  filters: AnalyticsFilters;
}) {
  if (visitors.length === 0) {
    return (
      <div className="rounded-2xl border border-[#0B0B0B]/8 bg-[#FFFFFF] p-8 text-center font-mono text-xs text-[#6E6B64]">
        No visitors match the current filters.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#0B0B0B]/10 bg-[#FFFFFF]">
      <table className="w-full min-w-[920px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[#0B0B0B]/10 bg-[#FAF7F0] font-mono text-[10px] font-semibold tracking-wider text-[#5A5750] uppercase">
            <th className="px-4 py-3">Visitor / IP</th>
            <th className="px-4 py-3">Location &amp; ISP</th>
            <th className="px-4 py-3">Device</th>
            <th className="px-4 py-3">Browser</th>
            <th className="px-4 py-3">OS</th>
            <th className="px-4 py-3">Views</th>
            <th className="px-4 py-3">First Seen</th>
            <th className="px-4 py-3">Last Seen</th>
            <th className="px-4 py-3 text-right">Activity</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#0B0B0B]/8 text-xs">
          {visitors.map((v) => {
            const activityHref = buildAnalyticsHref(
              {
                range: filters.range,
                view: "views",
                visitor: v.visitorId,
                page: 1,
                pageSize: filters.pageSize,
              },
              {}
            );

            return (
              <tr
                key={v.visitorId}
                className="transition-colors hover:bg-[#FAF7F0]/60"
              >
                <td className="px-4 py-3 align-top">
                  <p className="font-mono text-xs font-semibold text-[#0B0B0B]">
                    {v.ipAddress ?? "Local / Unknown"}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#6E6B64]">
                    ID {v.visitorId.slice(0, 10)}
                  </p>
                </td>

                <td className="px-4 py-3 align-top">
                  <p className="font-medium text-[#0B0B0B]">
                    <span className="mr-1.5">{countryCodeToFlag(v.country)}</span>
                    {formatLocationLine(v)}
                  </p>
                  {v.isp && (
                    <p className="mt-0.5 max-w-[200px] truncate font-mono text-[10px] text-[#6E6B64]">
                      {v.isp}
                    </p>
                  )}
                </td>

                <td className="px-4 py-3 align-top">
                  <DeviceBadge device={v.device} />
                </td>

                <td className="px-4 py-3 align-top font-mono text-xs text-[#0B0B0B]">
                  {v.browser ?? "Unknown"}
                  {v.browserVersion ? (
                    <span className="ml-1 text-[#6E6B64]">
                      v{v.browserVersion}
                    </span>
                  ) : null}
                </td>

                <td className="px-4 py-3 align-top font-mono text-xs text-[#5A5750]">
                  {v.os ?? "Unknown"}
                </td>

                <td className="px-4 py-3 align-top">
                  <span className="font-hero text-sm font-bold text-[#0B0B0B]">
                    {v.viewsCount}
                  </span>
                  <p className="font-mono text-[10px] text-[#6E6B64]">
                    {v.distinctPages} {v.distinctPages === 1 ? "page" : "pages"}
                  </p>
                </td>

                <td className="px-4 py-3 align-top font-mono text-[11px] whitespace-nowrap text-[#5A5750]">
                  {formatDhakaDateTime(v.firstSeen)}
                </td>

                <td className="px-4 py-3 align-top font-mono text-[11px] whitespace-nowrap text-[#0B0B0B]">
                  {formatDhakaDateTime(v.lastSeen)}
                </td>

                <td className="px-4 py-3 text-right align-top">
                  <Link
                    href={activityHref}
                    className="inline-flex items-center rounded-full border border-[#0B0B0B]/15 bg-[#FAF7F0] px-3 py-1 font-mono text-[11px] font-medium text-[#0B0B0B] transition-colors hover:border-[#455CE9] hover:text-[#455CE9]"
                  >
                    View activity
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
