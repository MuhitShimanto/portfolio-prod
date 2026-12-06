import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  type AnalyticsFilters,
  type AnalyticsRange,
  type AnalyticsView,
} from "@/lib/analytics-format";

const VALID_RANGES = new Set<AnalyticsRange>(["24h", "7d", "30d", "90d", "all"]);
const VALID_VIEWS = new Set<AnalyticsView>(["visitors", "views"]);
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

export interface AnalyticsKpis {
  totalViews: number;
  uniqueVisitors: number;
  uniqueIps: number;
  avgViewsPerVisitor: number;
  viewsDeltaPct: number | null;
  visitorsDeltaPct: number | null;
  ipsDeltaPct: number | null;
  avgDeltaPct: number | null;
}

export interface TimeSeriesBucket {
  key: string;
  label: string;
  views: number;
  uniqueVisitors: number;
}

export interface BreakdownItem {
  key: string;
  label: string;
  count: number;
  pct: number;
  filterKey?: "device" | "browser" | "os" | "country" | "path";
  filterValue?: string;
}

export interface VisitorGroupRow {
  visitorId: string;
  ipAddress: string | null;
  device: string;
  browser: string | null;
  browserVersion: string | null;
  os: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  isp: string | null;
  lastPath: string;
  referrer: string | null;
  viewsCount: number;
  distinctPages: number;
  firstSeen: string;
  lastSeen: string;
}

export interface PageViewRow {
  id: string;
  visitorId: string;
  ipAddress: string | null;
  path: string;
  referrer: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  device: string;
  browser: string | null;
  browserVersion: string | null;
  os: string | null;
  createdAt: string;
}

export interface AnalyticsFilterOptions {
  devices: string[];
  browsers: string[];
  oses: string[];
  countries: string[];
  paths: string[];
}

export interface VisitorAnalyticsData {
  kpis: AnalyticsKpis;
  timeSeries: TimeSeriesBucket[];
  breakdowns: {
    devices: BreakdownItem[];
    browsers: BreakdownItem[];
    oses: BreakdownItem[];
    countries: BreakdownItem[];
    paths: BreakdownItem[];
    referrers: BreakdownItem[];
  };
  visitors: VisitorGroupRow[];
  pageViews: PageViewRow[];
  totalItems: number;
  filterOptions: AnalyticsFilterOptions;
}

function pickParam(
  raw: string | string[] | undefined,
  maxLen = 120
): string | undefined {
  const str = Array.isArray(raw) ? raw[0] : raw;
  if (typeof str !== "string") return undefined;
  const trimmed = str.trim().slice(0, maxLen);
  return trimmed || undefined;
}

export function parseAnalyticsFilters(
  sp: Record<string, string | string[] | undefined>
): AnalyticsFilters {
  const rawRange = pickParam(sp.range, 10) as AnalyticsRange | undefined;
  const range: AnalyticsRange =
    rawRange && VALID_RANGES.has(rawRange) ? rawRange : "7d";

  const rawView = pickParam(sp.view, 16) as AnalyticsView | undefined;
  const view: AnalyticsView =
    rawView && VALID_VIEWS.has(rawView) ? rawView : "visitors";

  const rawPage = Number(pickParam(sp.page, 10) ?? "1");
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  return {
    range,
    view,
    device: pickParam(sp.device, 40),
    browser: pickParam(sp.browser, 60),
    os: pickParam(sp.os, 40),
    country: pickParam(sp.country, 20),
    path: pickParam(sp.path, 160),
    q: pickParam(sp.q, 100),
    visitor: pickParam(sp.visitor, 64),
    page,
    pageSize: 25,
  };
}

function rangeToMs(range: AnalyticsRange): number | null {
  switch (range) {
    case "24h":
      return 24 * 60 * 60 * 1000;
    case "7d":
      return 7 * 24 * 60 * 60 * 1000;
    case "30d":
      return 30 * 24 * 60 * 60 * 1000;
    case "90d":
      return 90 * 24 * 60 * 60 * 1000;
    case "all":
      return null;
  }
}

function nullableFilter(value: string | undefined): string | null | undefined {
  if (!value) return undefined;
  return value.toLowerCase() === "unknown" ? null : value;
}

export function buildWhere(
  filters: AnalyticsFilters,
  dateWindow?: { gte?: Date; lt?: Date }
): Prisma.VisitorLogWhereInput {
  const and: Prisma.VisitorLogWhereInput[] = [];

  if (dateWindow?.gte || dateWindow?.lt) {
    and.push({
      createdAt: {
        ...(dateWindow.gte ? { gte: dateWindow.gte } : {}),
        ...(dateWindow.lt ? { lt: dateWindow.lt } : {}),
      },
    });
  } else {
    const ms = rangeToMs(filters.range);
    if (ms !== null) {
      and.push({ createdAt: { gte: new Date(Date.now() - ms) } });
    }
  }

  if (filters.device) and.push({ device: filters.device });
  const browserVal = nullableFilter(filters.browser);
  if (browserVal !== undefined) and.push({ browser: browserVal });
  const osVal = nullableFilter(filters.os);
  if (osVal !== undefined) and.push({ os: osVal });
  const countryVal = nullableFilter(filters.country);
  if (countryVal !== undefined) and.push({ country: countryVal });
  if (filters.path) and.push({ path: filters.path });
  if (filters.visitor) and.push({ visitorId: filters.visitor });

  if (filters.q) {
    const q = filters.q;
    and.push({
      OR: [
        { ipAddress: { contains: q, mode: "insensitive" } },
        { visitorId: { startsWith: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { path: { contains: q, mode: "insensitive" } },
      ],
    });
  }

  return and.length > 0 ? { AND: and } : {};
}

function pctDelta(current: number, previous: number): number | null {
  if (previous <= 0) return current > 0 ? 100 : null;
  return Math.round(((current - previous) / previous) * 100);
}

async function computePeriodCounts(where: Prisma.VisitorLogWhereInput) {
  const [totalViews, visitorGroups, ipGroups] = await Promise.all([
    prisma.visitorLog.count({ where }),
    prisma.visitorLog.groupBy({ by: ["visitorId"], where }),
    prisma.visitorLog.groupBy({
      by: ["ipAddress"],
      where: { ...where, ipAddress: { not: null } },
    }),
  ]);

  const uniqueVisitors = visitorGroups.length;
  const uniqueIps = ipGroups.length;
  const avgViewsPerVisitor =
    uniqueVisitors > 0 ? Number((totalViews / uniqueVisitors).toFixed(2)) : 0;

  return { totalViews, uniqueVisitors, uniqueIps, avgViewsPerVisitor };
}

function dhakaDateParts(date: Date) {
  const shifted = new Date(date.getTime() + DHAKA_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function buildTimeSeries(
  rows: { createdAt: Date; visitorId: string }[],
  range: AnalyticsRange,
  now: Date
): TimeSeriesBucket[] {
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const buckets = new Map<
    string,
    { label: string; views: number; visitors: Set<string> }
  >();

  let mode: "hour" | "day" | "month" = "day";
  if (range === "24h") {
    mode = "hour";
  } else if (range === "all" && rows.length > 0) {
    const spanMs = now.getTime() - rows[0].createdAt.getTime();
    if (spanMs > 90 * 24 * 60 * 60 * 1000) {
      mode = "month";
    }
  }

  if (mode === "hour") {
    const startHourMs =
      Math.floor((now.getTime() - 23 * 60 * 60 * 1000) / (60 * 60 * 1000)) *
      (60 * 60 * 1000);
    for (let i = 0; i < 24; i++) {
      const d = new Date(startHourMs + i * 60 * 60 * 1000);
      const p = dhakaDateParts(d);
      const key = `${p.year}-${pad2(p.month + 1)}-${pad2(p.day)}T${pad2(p.hour)}`;
      buckets.set(key, {
        label: `${pad2(p.hour)}:00`,
        views: 0,
        visitors: new Set(),
      });
    }
  } else if (mode === "day") {
    const days =
      range === "7d"
        ? 7
        : range === "30d"
          ? 30
          : range === "90d"
            ? 90
            : rows.length > 0
              ? Math.max(
                  1,
                  Math.ceil(
                    (now.getTime() - rows[0].createdAt.getTime()) /
                      (24 * 60 * 60 * 1000)
                  ) + 1
                )
              : 7;

    const nowDhaka = dhakaDateParts(now);
    const todayDhakaUtc = Date.UTC(
      nowDhaka.year,
      nowDhaka.month,
      nowDhaka.day
    );
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(todayDhakaUtc - i * 24 * 60 * 60 * 1000);
      const key = `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
      buckets.set(key, {
        label: `${d.getUTCDate()} ${monthNames[d.getUTCMonth()]}`,
        views: 0,
        visitors: new Set(),
      });
    }
  }

  for (const row of rows) {
    const p = dhakaDateParts(row.createdAt);
    let key: string;
    let label: string;
    if (mode === "hour") {
      key = `${p.year}-${pad2(p.month + 1)}-${pad2(p.day)}T${pad2(p.hour)}`;
      label = `${pad2(p.hour)}:00`;
    } else if (mode === "day") {
      key = `${p.year}-${pad2(p.month + 1)}-${pad2(p.day)}`;
      label = `${p.day} ${monthNames[p.month]}`;
    } else {
      key = `${p.year}-${pad2(p.month + 1)}`;
      label = `${monthNames[p.month]} ${p.year}`;
    }

    let bucket = buckets.get(key);
    if (!bucket) {
      if (mode === "month") {
        bucket = { label, views: 0, visitors: new Set() };
        buckets.set(key, bucket);
      } else {
        continue;
      }
    }
    bucket.views += 1;
    bucket.visitors.add(row.visitorId);
  }

  if (mode === "month" && buckets.size === 0) {
    const p = dhakaDateParts(now);
    const key = `${p.year}-${pad2(p.month + 1)}`;
    buckets.set(key, {
      label: `${monthNames[p.month]} ${p.year}`,
      views: 0,
      visitors: new Set(),
    });
  }

  return Array.from(buckets.entries()).map(([key, val]) => ({
    key,
    label: val.label,
    views: val.views,
    uniqueVisitors: val.visitors.size,
  }));
}

function toBreakdown(
  entries: { key: string; label: string; count: number; filterValue?: string }[],
  total: number,
  filterKey?: BreakdownItem["filterKey"]
): BreakdownItem[] {
  const sorted = [...entries].sort((a, b) => b.count - a.count);
  const top = sorted.slice(0, 8);
  const restCount = sorted.slice(8).reduce((sum, item) => sum + item.count, 0);

  const result: BreakdownItem[] = top.map((item) => ({
    key: item.key,
    label: item.label,
    count: item.count,
    pct: total > 0 ? Math.round((item.count / total) * 100) : 0,
    filterKey,
    filterValue: item.filterValue ?? item.key,
  }));

  if (restCount > 0) {
    result.push({
      key: "__other__",
      label: "Other",
      count: restCount,
      pct: total > 0 ? Math.round((restCount / total) * 100) : 0,
    });
  }

  return result;
}

function extractReferrerHost(referrer: string | null): string {
  if (!referrer) return "Direct";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    return host || "Direct";
  } catch {
    return referrer.slice(0, 40) || "Direct";
  }
}

export async function getVisitorAnalytics(
  filters: AnalyticsFilters
): Promise<VisitorAnalyticsData> {
  const now = new Date();
  const rangeMs = rangeToMs(filters.range);
  const currentStart = rangeMs !== null ? new Date(now.getTime() - rangeMs) : undefined;
  const where = buildWhere(
    filters,
    currentStart ? { gte: currentStart } : undefined
  );

  const prevWhere =
    rangeMs !== null && currentStart
      ? buildWhere(filters, {
          gte: new Date(currentStart.getTime() - rangeMs),
          lt: currentStart,
        })
      : null;

  const [
    currentCounts,
    prevCounts,
    seriesRows,
    deviceGroups,
    browserGroups,
    osGroups,
    countryGroups,
    pathGroups,
    referrerGroups,
    distinctDevices,
    distinctBrowsers,
    distinctOses,
    distinctCountries,
    topPathsForFilter,
  ] = await Promise.all([
    computePeriodCounts(where),
    prevWhere ? computePeriodCounts(prevWhere) : Promise.resolve(null),
    prisma.visitorLog.findMany({
      where,
      select: { createdAt: true, visitorId: true },
      orderBy: { createdAt: "asc" },
      take: 50000,
    }),
    prisma.visitorLog.groupBy({
      by: ["device"],
      where,
      _count: { _all: true },
    }),
    prisma.visitorLog.groupBy({
      by: ["browser"],
      where,
      _count: { _all: true },
    }),
    prisma.visitorLog.groupBy({
      by: ["os"],
      where,
      _count: { _all: true },
    }),
    prisma.visitorLog.groupBy({
      by: ["country"],
      where,
      _count: { _all: true },
    }),
    prisma.visitorLog.groupBy({
      by: ["path"],
      where,
      _count: { _all: true },
    }),
    prisma.visitorLog.groupBy({
      by: ["referrer"],
      where,
      _count: { _all: true },
    }),
    prisma.visitorLog.findMany({
      distinct: ["device"],
      select: { device: true },
    }),
    prisma.visitorLog.findMany({
      distinct: ["browser"],
      select: { browser: true },
    }),
    prisma.visitorLog.findMany({
      distinct: ["os"],
      select: { os: true },
    }),
    prisma.visitorLog.findMany({
      distinct: ["country"],
      select: { country: true },
    }),
    prisma.visitorLog.groupBy({
      by: ["path"],
      _count: { _all: true },
      orderBy: { _count: { path: "desc" } },
      take: 50,
    }),
  ]);

  const kpis: AnalyticsKpis = {
    totalViews: currentCounts.totalViews,
    uniqueVisitors: currentCounts.uniqueVisitors,
    uniqueIps: currentCounts.uniqueIps,
    avgViewsPerVisitor: currentCounts.avgViewsPerVisitor,
    viewsDeltaPct: prevCounts
      ? pctDelta(currentCounts.totalViews, prevCounts.totalViews)
      : null,
    visitorsDeltaPct: prevCounts
      ? pctDelta(currentCounts.uniqueVisitors, prevCounts.uniqueVisitors)
      : null,
    ipsDeltaPct: prevCounts
      ? pctDelta(currentCounts.uniqueIps, prevCounts.uniqueIps)
      : null,
    avgDeltaPct: prevCounts
      ? pctDelta(currentCounts.avgViewsPerVisitor, prevCounts.avgViewsPerVisitor)
      : null,
  };

  const timeSeries = buildTimeSeries(seriesRows, filters.range, now);

  const referrerMap = new Map<string, number>();
  for (const r of referrerGroups) {
    const host = extractReferrerHost(r.referrer);
    referrerMap.set(host, (referrerMap.get(host) ?? 0) + r._count._all);
  }

  const total = currentCounts.totalViews;
  const breakdowns = {
    devices: toBreakdown(
      deviceGroups.map((d) => ({
        key: d.device,
        label: d.device,
        count: d._count._all,
      })),
      total,
      "device"
    ),
    browsers: toBreakdown(
      browserGroups.map((b) => ({
        key: b.browser ?? "unknown",
        label: b.browser ?? "Unknown",
        count: b._count._all,
        filterValue: b.browser ?? "unknown",
      })),
      total,
      "browser"
    ),
    oses: toBreakdown(
      osGroups.map((o) => ({
        key: o.os ?? "unknown",
        label: o.os ?? "Unknown",
        count: o._count._all,
        filterValue: o.os ?? "unknown",
      })),
      total,
      "os"
    ),
    countries: toBreakdown(
      countryGroups.map((c) => ({
        key: c.country ?? "unknown",
        label: c.country ?? "Unknown",
        count: c._count._all,
        filterValue: c.country ?? "unknown",
      })),
      total,
      "country"
    ),
    paths: toBreakdown(
      pathGroups.map((p) => ({
        key: p.path,
        label: p.path,
        count: p._count._all,
      })),
      total,
      "path"
    ),
    referrers: toBreakdown(
      Array.from(referrerMap.entries()).map(([host, count]) => ({
        key: host,
        label: host,
        count,
      })),
      total
    ),
  };

  let visitors: VisitorGroupRow[] = [];
  let pageViews: PageViewRow[] = [];
  let totalItems = 0;

  if (filters.view === "visitors") {
    const grouped = await prisma.visitorLog.groupBy({
      by: ["visitorId"],
      where,
      _count: { _all: true },
      _min: { createdAt: true },
      _max: { createdAt: true },
      orderBy: { _max: { createdAt: "desc" } },
    });

    totalItems = grouped.length;
    const offset = (filters.page - 1) * filters.pageSize;
    const slice = grouped.slice(offset, offset + filters.pageSize);
    const pageIds = slice.map((g) => g.visitorId);

    if (pageIds.length > 0) {
      const [latestRows, distinctPageRows] = await Promise.all([
        prisma.visitorLog.findMany({
          where: { ...where, visitorId: { in: pageIds } },
          orderBy: { createdAt: "desc" },
          distinct: ["visitorId"],
        }),
        prisma.visitorLog.groupBy({
          by: ["visitorId", "path"],
          where: { ...where, visitorId: { in: pageIds } },
        }),
      ]);

      const latestByVisitor = new Map(latestRows.map((r) => [r.visitorId, r]));
      const pageCountByVisitor = new Map<string, number>();
      for (const row of distinctPageRows) {
        pageCountByVisitor.set(
          row.visitorId,
          (pageCountByVisitor.get(row.visitorId) ?? 0) + 1
        );
      }

      visitors = slice.map((g) => {
        const latest = latestByVisitor.get(g.visitorId);
        return {
          visitorId: g.visitorId,
          ipAddress: latest?.ipAddress ?? null,
          device: latest?.device ?? "Desktop",
          browser: latest?.browser ?? null,
          browserVersion: latest?.browserVersion ?? null,
          os: latest?.os ?? null,
          country: latest?.country ?? null,
          region: latest?.region ?? null,
          city: latest?.city ?? null,
          isp: latest?.isp ?? null,
          lastPath: latest?.path ?? "/",
          referrer: latest?.referrer ?? null,
          viewsCount: g._count._all,
          distinctPages: pageCountByVisitor.get(g.visitorId) ?? 1,
          firstSeen: (g._min.createdAt ?? now).toISOString(),
          lastSeen: (g._max.createdAt ?? now).toISOString(),
        };
      });
    }
  } else {
    const offset = (filters.page - 1) * filters.pageSize;
    const [rows, count] = await Promise.all([
      prisma.visitorLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: offset,
        take: filters.pageSize,
      }),
      prisma.visitorLog.count({ where }),
    ]);

    totalItems = count;
    pageViews = rows.map((r) => ({
      id: r.id,
      visitorId: r.visitorId,
      ipAddress: r.ipAddress,
      path: r.path,
      referrer: r.referrer,
      country: r.country,
      region: r.region,
      city: r.city,
      device: r.device,
      browser: r.browser,
      browserVersion: r.browserVersion,
      os: r.os,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  const filterOptions: AnalyticsFilterOptions = {
    devices: distinctDevices.map((d) => d.device).sort(),
    browsers: Array.from(
      new Set(distinctBrowsers.map((b) => b.browser ?? "unknown"))
    ).sort(),
    oses: Array.from(new Set(distinctOses.map((o) => o.os ?? "unknown"))).sort(),
    countries: Array.from(
      new Set(distinctCountries.map((c) => c.country ?? "unknown"))
    ).sort(),
    paths: topPathsForFilter.map((p) => p.path),
  };

  return {
    kpis,
    timeSeries,
    breakdowns,
    visitors,
    pageViews,
    totalItems,
    filterOptions,
  };
}
