import { prisma } from "@/lib/prisma";

export interface GeoInfo {
  country: string | null;
  region: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
  isp: string | null;
}

const EMPTY_GEO: GeoInfo = {
  country: null,
  region: null,
  city: null,
  latitude: null,
  longitude: null,
  timezone: null,
  isp: null,
};

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const CACHE_MAX_ENTRIES = 500;
const DB_REUSE_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const geoCache = new Map<string, { value: GeoInfo; expiresAt: number }>();

function isPrivateOrLocalIp(ip: string | null): boolean {
  if (!ip) return true;
  const normalized = ip.trim().toLowerCase();
  if (!normalized || normalized === "unknown") return true;
  if (normalized === "::1" || normalized.startsWith("::ffff:127.")) return true;
  if (normalized.startsWith("127.") || normalized.startsWith("10.")) return true;
  if (normalized.startsWith("192.168.")) return true;
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true;
  if (normalized.startsWith("fe80:")) return true;

  // 172.16.0.0 - 172.31.255.255
  const match172 = normalized.match(/^172\.(\d{1,3})\./);
  if (match172) {
    const secondOctet = Number(match172[1]);
    if (secondOctet >= 16 && secondOctet <= 31) return true;
  }

  return false;
}

function safeDecode(value: string | null): string | null {
  if (!value) return null;
  try {
    return decodeURIComponent(value).trim() || null;
  } catch {
    return value.trim() || null;
  }
}

function parseCoord(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function setGeoCache(ip: string, value: GeoInfo) {
  if (geoCache.size >= CACHE_MAX_ENTRIES) {
    const firstKey = geoCache.keys().next().value;
    if (firstKey) geoCache.delete(firstKey);
  }
  geoCache.set(ip, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

export async function lookupGeo(
  ip: string | null,
  headers: Headers
): Promise<GeoInfo> {
  if (isPrivateOrLocalIp(ip)) {
    return { ...EMPTY_GEO };
  }

  const headerCountry =
    headers.get("x-vercel-ip-country")?.trim() ||
    headers.get("cf-ipcountry")?.trim() ||
    null;
  const headerRegion = safeDecode(headers.get("x-vercel-ip-country-region"));
  const headerCity = safeDecode(headers.get("x-vercel-ip-city"));
  const headerLat = parseCoord(headers.get("x-vercel-ip-latitude"));
  const headerLon = parseCoord(headers.get("x-vercel-ip-longitude"));
  const headerTz = headers.get("x-vercel-ip-timezone")?.trim() || null;

  if (headerCity) {
    return {
      country: headerCountry,
      region: headerRegion,
      city: headerCity,
      latitude: headerLat,
      longitude: headerLon,
      timezone: headerTz,
      isp: null,
    };
  }

  const targetIp = ip!.trim();
  const cached = geoCache.get(targetIp);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  try {
    const recentDb = await prisma.visitorLog.findFirst({
      where: {
        ipAddress: targetIp,
        country: { not: null },
        createdAt: { gte: new Date(Date.now() - DB_REUSE_DAYS_MS) },
      },
      orderBy: { createdAt: "desc" },
      select: {
        country: true,
        region: true,
        city: true,
        latitude: true,
        longitude: true,
        timezone: true,
        isp: true,
      },
    });

    if (recentDb?.country) {
      const dbGeo: GeoInfo = {
        country: recentDb.country,
        region: recentDb.region,
        city: recentDb.city,
        latitude: recentDb.latitude,
        longitude: recentDb.longitude,
        timezone: recentDb.timezone,
        isp: recentDb.isp,
      };
      setGeoCache(targetIp, dbGeo);
      return dbGeo;
    }
  } catch {
    // Continue to remote lookup if DB check fails
  }

  try {
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(targetIp)}`, {
      signal: AbortSignal.timeout(2000),
      cache: "no-store",
    });

    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        country_code?: string;
        region?: string;
        city?: string;
        latitude?: number;
        longitude?: number;
        timezone?: { id?: string };
        connection?: { isp?: string };
      };

      if (data.success) {
        const result: GeoInfo = {
          country: data.country_code?.trim() || headerCountry,
          region: data.region?.trim() || headerRegion,
          city: data.city?.trim() || null,
          latitude: typeof data.latitude === "number" ? data.latitude : headerLat,
          longitude: typeof data.longitude === "number" ? data.longitude : headerLon,
          timezone: data.timezone?.id?.trim() || headerTz,
          isp: data.connection?.isp?.trim() || null,
        };
        setGeoCache(targetIp, result);
        return result;
      }
    }
  } catch {
    // Swallow network / timeout errors and fall back to header country
  }

  return {
    ...EMPTY_GEO,
    country: headerCountry,
    region: headerRegion,
    latitude: headerLat,
    longitude: headerLon,
    timezone: headerTz,
  };
}
