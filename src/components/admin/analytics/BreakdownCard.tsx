import Link from "next/link";
import {
  buildAnalyticsHref,
  countryCodeToFlag,
  formatCountryLabel,
  type AnalyticsFilters,
} from "@/lib/analytics-format";
import type { BreakdownItem } from "@/lib/visitor-analytics";

interface BreakdownCardProps {
  title: string;
  items: BreakdownItem[];
  filters: AnalyticsFilters;
  isCountry?: boolean;
}

export function BreakdownCard({
  title,
  items,
  filters,
  isCountry = false,
}: BreakdownCardProps) {
  return (
    <div className="rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-5 shadow-xs sm:p-6">
      <h3 className="font-mono text-xs font-semibold tracking-widest text-[#5A5750] uppercase">
        {title}
      </h3>

      {items.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-[#0B0B0B]/8 bg-[#FFFFFF] p-5 text-center font-mono text-xs text-[#6E6B64]">
          No data in this range.
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {items.map((item) => {
            const displayLabel = isCountry
              ? `${countryCodeToFlag(item.key === "unknown" ? null : item.key)} ${formatCountryLabel(item.key)}`
              : item.label;

            const isFiltered =
              item.filterKey &&
              item.filterValue &&
              filters[item.filterKey] === item.filterValue;

            const content = (
              <div className="relative overflow-hidden rounded-xl border border-[#0B0B0B]/8 bg-[#FFFFFF] px-3 py-2 transition-colors hover:border-[#455CE9]/35">
                <div
                  style={{ width: `${Math.max(4, item.pct)}%` }}
                  className={`absolute inset-y-0 left-0 transition-all ${
                    isFiltered ? "bg-[#455CE9]/20" : "bg-[#455CE9]/10"
                  }`}
                />
                <div className="relative flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="truncate font-medium text-[#0B0B0B]">
                    {displayLabel}
                  </span>
                  <span className="shrink-0 text-[11px] text-[#5A5750]">
                    {item.count}{" "}
                    <span className="text-[#6E6B64]">({item.pct}%)</span>
                  </span>
                </div>
              </div>
            );

            if (item.filterKey && item.filterValue && item.key !== "__other__") {
              const href = buildAnalyticsHref(filters, {
                [item.filterKey]: isFiltered ? undefined : item.filterValue,
                page: 1,
              });
              return (
                <Link key={item.key} href={href} className="block">
                  {content}
                </Link>
              );
            }

            return <div key={item.key}>{content}</div>;
          })}
        </div>
      )}
    </div>
  );
}
