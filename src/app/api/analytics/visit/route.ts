import { after, NextResponse } from "next/server";
import { lookupGeo } from "@/lib/geo";
import { prisma } from "@/lib/prisma";
import { getClientMeta, getVisitorId, isSameOriginRequest } from "@/lib/security";
import { parseUserAgent } from "@/lib/user-agent";

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const raw = await request.text();
    if (raw.length > 2048) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    let body: Record<string, unknown> = {};
    try {
      body = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const rawPath = typeof body.path === "string" ? body.path.trim() : "/";
    const path = rawPath.startsWith("/") ? rawPath.slice(0, 160) : "/";
    if (path.startsWith("/admin")) {
      return NextResponse.json({ ok: true });
    }

    const rawReferrer = typeof body.referrer === "string" ? body.referrer.trim() : "";
    const referrer = rawReferrer ? rawReferrer.slice(0, 240) : null;

    const meta = getClientMeta(request);
    const visitorId = getVisitorId(meta);
    const parsedUa = parseUserAgent(meta.userAgent);
    const headers = new Headers(request.headers);

    after(async () => {
      try {
        const geo = await lookupGeo(meta.ip, headers);
        await prisma.visitorLog.create({
          data: {
            visitorId,
            ipAddress: meta.ip,
            ipHash: meta.ipHash,
            path,
            referrer,
            country: geo.country ?? meta.country,
            region: geo.region,
            city: geo.city,
            latitude: geo.latitude,
            longitude: geo.longitude,
            timezone: geo.timezone,
            isp: geo.isp,
            device: meta.device,
            browser: parsedUa.browser,
            browserVersion: parsedUa.browserVersion,
            os: parsedUa.os,
            userAgent: meta.userAgent,
          },
        });
      } catch {
        // Swallow analytics logging errors so they never affect public requests
      }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
