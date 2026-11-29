import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClientMeta, getVisitorId, isSameOriginRequest } from "@/lib/security";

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

    await prisma.visitorLog.create({
      data: {
        visitorId,
        path,
        referrer,
        country: meta.country,
        device: meta.device,
        userAgent: meta.userAgent,
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
