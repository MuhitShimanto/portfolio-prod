import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  buildAnalyticsHref,
  type AnalyticsFilters,
} from "@/lib/analytics-format";

interface PaginationProps {
  filters: AnalyticsFilters;
  totalItems: number;
}

export function Pagination({ filters, totalItems }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / filters.pageSize));
  const currentPage = Math.min(filters.page, totalPages);

  const start = totalItems === 0 ? 0 : (currentPage - 1) * filters.pageSize + 1;
  const end = Math.min(totalItems, currentPage * filters.pageSize);

  const pages: number[] = [];
  const windowStart = Math.max(1, currentPage - 2);
  const windowEnd = Math.min(totalPages, currentPage + 2);
  for (let p = windowStart; p <= windowEnd; p++) {
    pages.push(p);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
      <p className="font-mono text-xs text-[#5A5750]">
        Showing <span className="font-semibold text-[#0B0B0B]">{start}</span>–
        <span className="font-semibold text-[#0B0B0B]">{end}</span> of{" "}
        <span className="font-semibold text-[#0B0B0B]">{totalItems}</span>
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          {currentPage > 1 ? (
            <Link
              href={buildAnalyticsHref(filters, { page: currentPage - 1 })}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#0B0B0B]/12 bg-[#FFFFFF] px-3 font-mono text-xs text-[#0B0B0B] transition-colors hover:border-[#455CE9] hover:text-[#455CE9]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </Link>
          ) : (
            <span className="inline-flex h-8 items-center gap-1 rounded-full border border-[#0B0B0B]/8 bg-[#FAF7F0] px-3 font-mono text-xs text-[#6E6B64]/60">
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </span>
          )}

          {windowStart > 1 && (
            <>
              <Link
                href={buildAnalyticsHref(filters, { page: 1 })}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0B0B0B]/12 bg-[#FFFFFF] font-mono text-xs text-[#0B0B0B] hover:border-[#455CE9] hover:text-[#455CE9]"
              >
                1
              </Link>
              {windowStart > 2 && (
                <span className="px-1 font-mono text-xs text-[#6E6B64]">…</span>
              )}
            </>
          )}

          {pages.map((p) => (
            <Link
              key={p}
              href={buildAnalyticsHref(filters, { page: p })}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs transition-colors ${
                p === currentPage
                  ? "bg-[#455CE9] font-semibold text-[#F5F0E6]"
                  : "border border-[#0B0B0B]/12 bg-[#FFFFFF] text-[#0B0B0B] hover:border-[#455CE9] hover:text-[#455CE9]"
              }`}
            >
              {p}
            </Link>
          ))}

          {windowEnd < totalPages && (
            <>
              {windowEnd < totalPages - 1 && (
                <span className="px-1 font-mono text-xs text-[#6E6B64]">…</span>
              )}
              <Link
                href={buildAnalyticsHref(filters, { page: totalPages })}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0B0B0B]/12 bg-[#FFFFFF] font-mono text-xs text-[#0B0B0B] hover:border-[#455CE9] hover:text-[#455CE9]"
              >
                {totalPages}
              </Link>
            </>
          )}

          {currentPage < totalPages ? (
            <Link
              href={buildAnalyticsHref(filters, { page: currentPage + 1 })}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#0B0B0B]/12 bg-[#FFFFFF] px-3 font-mono text-xs text-[#0B0B0B] transition-colors hover:border-[#455CE9] hover:text-[#455CE9]"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <span className="inline-flex h-8 items-center gap-1 rounded-full border border-[#0B0B0B]/8 bg-[#FAF7F0] px-3 font-mono text-xs text-[#6E6B64]/60">
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      )}
    </div>
  );
}
