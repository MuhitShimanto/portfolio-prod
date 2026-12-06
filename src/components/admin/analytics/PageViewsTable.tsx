import {
  countryCodeToFlag,
  formatDhakaDateTime,
} from "@/lib/analytics-format";
import type { PageViewRow } from "@/lib/visitor-analytics";
import {
  DeviceBadge,
  formatLocationLine,
} from "@/components/admin/analytics/VisitorsTable";

export function PageViewsTable({ views }: { views: PageViewRow[] }) {
  if (views.length === 0) {
    return (
      <div className="rounded-2xl border border-[#0B0B0B]/8 bg-[#FFFFFF] p-8 text-center font-mono text-xs text-[#6E6B64]">
        No page views match the current filters.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#0B0B0B]/10 bg-[#FFFFFF]">
      <table className="w-full min-w-[900px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[#0B0B0B]/10 bg-[#FAF7F0] font-mono text-[10px] font-semibold tracking-wider text-[#5A5750] uppercase">
            <th className="px-4 py-3">Time (GMT+6)</th>
            <th className="px-4 py-3">Path</th>
            <th className="px-4 py-3">IP Address</th>
            <th className="px-4 py-3">Location</th>
            <th className="px-4 py-3">Device</th>
            <th className="px-4 py-3">Browser</th>
            <th className="px-4 py-3">OS</th>
            <th className="px-4 py-3">Referrer</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#0B0B0B]/8 text-xs">
          {views.map((row) => (
            <tr
              key={row.id}
              className="transition-colors hover:bg-[#FAF7F0]/60"
            >
              <td className="px-4 py-3 align-top font-mono text-[11px] whitespace-nowrap text-[#5A5750]">
                {formatDhakaDateTime(row.createdAt)}
              </td>

              <td className="px-4 py-3 align-top font-mono text-xs font-semibold text-[#0B0B0B]">
                {row.path}
              </td>

              <td className="px-4 py-3 align-top">
                <p className="font-mono text-xs text-[#0B0B0B]">
                  {row.ipAddress ?? "Local / Unknown"}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-[#6E6B64]">
                  ID {row.visitorId.slice(0, 8)}
                </p>
              </td>

              <td className="px-4 py-3 align-top text-[#0B0B0B]">
                <span className="mr-1.5">{countryCodeToFlag(row.country)}</span>
                {formatLocationLine(row)}
              </td>

              <td className="px-4 py-3 align-top">
                <DeviceBadge device={row.device} />
              </td>

              <td className="px-4 py-3 align-top font-mono text-xs text-[#0B0B0B]">
                {row.browser ?? "Unknown"}
                {row.browserVersion ? (
                  <span className="ml-1 text-[#6E6B64]">
                    v{row.browserVersion}
                  </span>
                ) : null}
              </td>

              <td className="px-4 py-3 align-top font-mono text-xs text-[#5A5750]">
                {row.os ?? "Unknown"}
              </td>

              <td className="max-w-[200px] truncate px-4 py-3 align-top font-mono text-[11px] text-[#6E6B64]">
                {row.referrer ?? "Direct"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
