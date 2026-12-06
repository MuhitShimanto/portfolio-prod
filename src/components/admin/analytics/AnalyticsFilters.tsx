"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, X } from "lucide-react";
import {
  ANALYTICS_RANGES,
  formatCountryLabel,
  type AnalyticsFilters as FiltersType,
} from "@/lib/analytics-format";
import type { AnalyticsFilterOptions } from "@/lib/visitor-analytics";

interface AnalyticsFiltersProps {
  filters: FiltersType;
  options: AnalyticsFilterOptions;
}

export function AnalyticsFilters({ filters, options }: AnalyticsFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(filters.q ?? "");
  const [prevQ, setPrevQ] = useState(filters.q ?? "");

  if ((filters.q ?? "") !== prevQ) {
    setPrevQ(filters.q ?? "");
    setSearchValue(filters.q ?? "");
  }

  const updateParams = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");

    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  useEffect(() => {
    const trimmed = searchValue.trim();
    const currentQ = (filters.q ?? "").trim();
    if (trimmed === currentQ) return;

    const timer = setTimeout(() => {
      updateParams({ q: trimmed || undefined });
    }, 400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchValue]);

  const hasActiveFilters = Boolean(
    filters.device ||
      filters.browser ||
      filters.os ||
      filters.country ||
      filters.path ||
      filters.q ||
      filters.visitor ||
      filters.range !== "7d"
  );

  const activeChips: { key: string; label: string; clear: () => void }[] = [];
  if (filters.device) {
    activeChips.push({
      key: "device",
      label: `Device: ${filters.device}`,
      clear: () => updateParams({ device: undefined }),
    });
  }
  if (filters.browser) {
    activeChips.push({
      key: "browser",
      label: `Browser: ${filters.browser === "unknown" ? "Unknown" : filters.browser}`,
      clear: () => updateParams({ browser: undefined }),
    });
  }
  if (filters.os) {
    activeChips.push({
      key: "os",
      label: `OS: ${filters.os === "unknown" ? "Unknown" : filters.os}`,
      clear: () => updateParams({ os: undefined }),
    });
  }
  if (filters.country) {
    activeChips.push({
      key: "country",
      label: `Country: ${formatCountryLabel(filters.country)}`,
      clear: () => updateParams({ country: undefined }),
    });
  }
  if (filters.path) {
    activeChips.push({
      key: "path",
      label: `Page: ${filters.path}`,
      clear: () => updateParams({ path: undefined }),
    });
  }
  if (filters.visitor) {
    activeChips.push({
      key: "visitor",
      label: `Visitor: ${filters.visitor.slice(0, 10)}…`,
      clear: () => updateParams({ visitor: undefined }),
    });
  }
  if (filters.q) {
    activeChips.push({
      key: "q",
      label: `Search: "${filters.q}"`,
      clear: () => {
        setSearchValue("");
        updateParams({ q: undefined });
      },
    });
  }

  return (
    <div className="space-y-4 rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Time range segmented pills */}
        <div
          role="group"
          aria-label="Date range"
          className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#0B0B0B]/10 bg-[#FFFFFF] p-1"
        >
          {ANALYTICS_RANGES.map((r) => {
            const active = filters.range === r.value;
            return (
              <button
                key={r.value}
                type="button"
                onClick={() =>
                  updateParams({
                    range: r.value === "7d" ? undefined : r.value,
                  })
                }
                className={`cursor-pointer rounded-full px-3 py-1 font-mono text-xs transition-colors ${
                  active
                    ? "bg-[#455CE9] font-semibold text-[#F5F0E6]"
                    : "text-[#5A5750] hover:bg-[#FAF7F0] hover:text-[#0B0B0B]"
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        {/* Search + Reset */}
        <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-initial">
          <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6B64]" />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search IP, visitor ID, city, path..."
              className="w-full rounded-xl border border-[#0B0B0B]/14 bg-[#FFFFFF] py-2 pr-3 pl-8 text-xs text-[#0B0B0B] placeholder:text-[#6E6B64]/80 focus:border-[#455CE9] focus:ring-2 focus:ring-[#455CE9]/15 focus:outline-none"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchValue("");
                const params = new URLSearchParams();
                if (filters.view !== "visitors") params.set("view", filters.view);
                const qs = params.toString();
                router.replace(qs ? `${pathname}?${qs}` : pathname, {
                  scroll: false,
                });
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#0B0B0B]/12 bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#5A5750] transition-colors hover:border-[#455CE9]/40 hover:text-[#455CE9]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Dropdown Filters */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <FilterSelect
          label="Device"
          value={filters.device ?? ""}
          options={options.devices.map((d) => ({ value: d, label: d }))}
          onChange={(v) => updateParams({ device: v || undefined })}
        />
        <FilterSelect
          label="Browser"
          value={filters.browser ?? ""}
          options={options.browsers.map((b) => ({
            value: b,
            label: b === "unknown" ? "Unknown" : b,
          }))}
          onChange={(v) => updateParams({ browser: v || undefined })}
        />
        <FilterSelect
          label="OS"
          value={filters.os ?? ""}
          options={options.oses.map((o) => ({
            value: o,
            label: o === "unknown" ? "Unknown" : o,
          }))}
          onChange={(v) => updateParams({ os: v || undefined })}
        />
        <FilterSelect
          label="Country"
          value={filters.country ?? ""}
          options={options.countries.map((c) => ({
            value: c,
            label: formatCountryLabel(c),
          }))}
          onChange={(v) => updateParams({ country: v || undefined })}
        />
        <FilterSelect
          label="Page Path"
          value={filters.path ?? ""}
          options={options.paths.map((p) => ({ value: p, label: p }))}
          onChange={(v) => updateParams({ path: v || undefined })}
        />
      </div>

      {/* Active filter chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-[#0B0B0B]/8 pt-3">
          <span className="font-mono text-[10px] tracking-wider text-[#6E6B64] uppercase">
            Active:
          </span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#455CE9]/25 bg-[#455CE9]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#455CE9] transition-colors hover:bg-[#455CE9]/15"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-[10px] font-medium tracking-wider text-[#6E6B64] uppercase">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#0B0B0B]/14 bg-[#FFFFFF] px-3 py-2 text-xs text-[#0B0B0B] focus:border-[#455CE9] focus:ring-2 focus:ring-[#455CE9]/15 focus:outline-none"
      >
        <option value="">All</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
