export type AnalyticsRange = "24h" | "7d" | "30d" | "90d" | "all";
export type AnalyticsView = "visitors" | "views";

export interface AnalyticsFilters {
  range: AnalyticsRange;
  view: AnalyticsView;
  device?: string;
  browser?: string;
  os?: string;
  country?: string;
  path?: string;
  q?: string;
  visitor?: string;
  page: number;
  pageSize: number;
}

export const ANALYTICS_RANGES: { value: AnalyticsRange; label: string }[] = [
  { value: "24h", label: "24h" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
  { value: "90d", label: "90d" },
  { value: "all", label: "All time" },
];

export const DHAKA_TIME_ZONE = "Asia/Dhaka";

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: DHAKA_TIME_ZONE,
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatDhakaDateTime(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return dateTimeFormatter.format(date);
}

const regionNames =
  typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function"
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

export function countryCodeToFlag(code: string | null | undefined): string {
  if (!code || code.length !== 2) return "🌐";
  const upper = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return "🌐";
  const cp1 = 0x1f1e6 + upper.charCodeAt(0) - 65;
  const cp2 = 0x1f1e6 + upper.charCodeAt(1) - 65;
  return String.fromCodePoint(cp1, cp2);
}

export function formatCountryLabel(code: string | null | undefined): string {
  if (!code || code === "unknown") return "Unknown";
  const upper = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return code;
  try {
    return regionNames?.of(upper) ?? upper;
  } catch {
    return upper;
  }
}

export function buildAnalyticsHref(
  current: AnalyticsFilters,
  overrides: Partial<AnalyticsFilters>
): string {
  const merged: AnalyticsFilters = { ...current, ...overrides };
  const params = new URLSearchParams();

  if (merged.range && merged.range !== "7d") params.set("range", merged.range);
  if (merged.view && merged.view !== "visitors") params.set("view", merged.view);
  if (merged.device) params.set("device", merged.device);
  if (merged.browser) params.set("browser", merged.browser);
  if (merged.os) params.set("os", merged.os);
  if (merged.country) params.set("country", merged.country);
  if (merged.path) params.set("path", merged.path);
  if (merged.q) params.set("q", merged.q);
  if (merged.visitor) params.set("visitor", merged.visitor);
  if (merged.page > 1) params.set("page", String(merged.page));

  const qs = params.toString();
  return qs ? `/admin/analytics?${qs}` : "/admin/analytics";
}
