import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

export type SecuritySeverity = "LOW" | "MEDIUM" | "HIGH";
export type SecurityEventType =
  | "RATE_LIMIT"
  | "HONEYPOT"
  | "BOT_TIMING"
  | "ORIGIN_MISMATCH"
  | "PAYLOAD_TOO_LARGE"
  | "HEADER_INJECTION"
  | "INVALID_INPUT"
  | "AUTH_DENIED";

export interface ClientMeta {
  ip: string | null;
  ipHash: string;
  ipMasked: string;
  country: string | null;
  userAgent: string | null;
  device: "Desktop" | "Mobile" | "Tablet" | "Bot";
}

const CONTACT_WINDOW_MS = 15 * 60 * 1000;
const CONTACT_MAX_REQUESTS = 5;
const memoryRateMap = new Map<string, number[]>();

function hashValue(value: string): string {
  const salt = process.env.AUTH_SECRET ?? "portfolio-security-salt";
  return createHash("sha256").update(`${salt}:${value}`).digest("hex").slice(0, 24);
}

export function maskIpAddress(ip: string): string {
  if (!ip || ip === "unknown") return "unknown";
  if (ip.includes(".")) {
    const parts = ip.split(".");
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.***`;
    }
  }
  if (ip.includes(":")) {
    const parts = ip.split(":");
    return `${parts.slice(0, 3).join(":")}:****`;
  }
  return "masked";
}

export function detectDevice(ua: string | null): ClientMeta["device"] {
  if (!ua) return "Desktop";
  const lower = ua.toLowerCase();
  if (/bot|crawl|spider|slurp|curl|wget|python-requests|headless/.test(lower)) {
    return "Bot";
  }
  if (/ipad|tablet|playbook|silk/.test(lower)) {
    return "Tablet";
  }
  if (/mobi|android|iphone|ipod/.test(lower)) {
    return "Mobile";
  }
  return "Desktop";
}

export function getClientMeta(request: Request): ClientMeta {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  const forwardedIp = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const rawIp = cfIp || realIp || forwardedIp || "unknown";
  const ip = rawIp && rawIp !== "unknown" ? rawIp.slice(0, 64) : null;

  const uaRaw = request.headers.get("user-agent")?.trim() ?? null;
  const userAgent = uaRaw ? uaRaw.slice(0, 240) : null;
  const country =
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    null;

  return {
    ip,
    ipHash: hashValue(rawIp),
    ipMasked: maskIpAddress(rawIp),
    country,
    userAgent,
    device: detectDevice(userAgent),
  };
}

export function getVisitorId(meta: ClientMeta): string {
  return hashValue(`${meta.ipHash}:${meta.userAgent ?? "no-ua"}`);
}

export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Non-browser or same-origin navigation without Origin

  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return true;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    return originHost === host.split(",")[0].trim().toLowerCase();
  } catch {
    return false;
  }
}

export async function recordSecurityEvent(params: {
  type: SecurityEventType;
  severity: SecuritySeverity;
  meta: ClientMeta;
  path: string;
  details: string;
}): Promise<void> {
  try {
    await prisma.securityEvent.create({
      data: {
        type: params.type,
        severity: params.severity,
        ipHash: params.meta.ipHash,
        ipMasked: params.meta.ipMasked,
        country: params.meta.country,
        path: params.path,
        userAgent: params.meta.userAgent,
        details: params.details.slice(0, 400),
      },
    });
  } catch (err) {
    console.error("Failed to record security event:", err);
  }
}

export async function checkContactRateLimit(ipHash: string): Promise<{
  allowed: boolean;
  retryAfterSeconds: number;
}> {
  const now = Date.now();
  const cutoff = now - CONTACT_WINDOW_MS;

  const timestamps = (memoryRateMap.get(ipHash) ?? []).filter((t) => t > cutoff);
  if (timestamps.length >= CONTACT_MAX_REQUESTS) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + CONTACT_WINDOW_MS - now) / 1000));
    memoryRateMap.set(ipHash, timestamps);
    return { allowed: false, retryAfterSeconds };
  }

  try {
    const recentDbCount = await prisma.contactMessage.count({
      where: {
        ipHash,
        createdAt: { gte: new Date(cutoff) },
      },
    });
    if (recentDbCount >= CONTACT_MAX_REQUESTS) {
      return { allowed: false, retryAfterSeconds: 60 };
    }
  } catch {
    // Fall back to in-memory window if DB is momentarily unavailable
  }

  timestamps.push(now);
  memoryRateMap.set(ipHash, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}
