import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  checkContactRateLimit,
  getClientMeta,
  isSameOriginRequest,
  recordSecurityEvent,
} from "@/lib/security";

const MAX_BODY_BYTES = 16 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONTROL_CHAR_REGEX = /[\r\n\0]/;
const MIN_FORM_FILL_MS = 1500;

export async function POST(request: Request) {
  const meta = getClientMeta(request);

  try {
    // 1. Cross-origin guard
    if (!isSameOriginRequest(request)) {
      await recordSecurityEvent({
        type: "ORIGIN_MISMATCH",
        severity: "HIGH",
        meta,
        path: "/api/contact",
        details: `Blocked cross-origin POST from ${request.headers.get("origin") ?? "unknown"}`,
      });
      return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
    }

    // 2. Payload size guard (Content-Length + raw body check)
    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (contentLength > MAX_BODY_BYTES) {
      await recordSecurityEvent({
        type: "PAYLOAD_TOO_LARGE",
        severity: "MEDIUM",
        meta,
        path: "/api/contact",
        details: `Rejected oversized Content-Length (${contentLength} bytes)`,
      });
      return NextResponse.json({ error: "Payload too large." }, { status: 413 });
    }

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      await recordSecurityEvent({
        type: "PAYLOAD_TOO_LARGE",
        severity: "MEDIUM",
        meta,
        path: "/api/contact",
        details: "Rejected oversized contact payload (>16KB)",
      });
      return NextResponse.json({ error: "Payload too large." }, { status: 413 });
    }

    let body: Record<string, unknown>;
    try {
      body = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      await recordSecurityEvent({
        type: "INVALID_INPUT",
        severity: "LOW",
        meta,
        path: "/api/contact",
        details: "Malformed JSON body sent to contact endpoint",
      });
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    // 3. Rate limit check
    const rate = await checkContactRateLimit(meta.ipHash);
    if (!rate.allowed) {
      await recordSecurityEvent({
        type: "RATE_LIMIT",
        severity: "HIGH",
        meta,
        path: "/api/contact",
        details: `Contact rate limit exceeded (retry in ${rate.retryAfterSeconds}s)`,
      });
      return NextResponse.json(
        { error: "Too many messages sent. Please wait a few minutes and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    // 4. Honeypot check (silent discard so bots do not retry)
    const honeypot = typeof body?.website === "string" ? body.website.trim() : "";
    if (honeypot.length > 0) {
      await recordSecurityEvent({
        type: "HONEYPOT",
        severity: "MEDIUM",
        meta,
        path: "/api/contact",
        details: `Honeypot field populated ("${honeypot.slice(0, 60)}")`,
      });
      return NextResponse.json({ ok: true, id: "accepted" }, { status: 201 });
    }

    // 5. Bot timing check
    const formLoadedAt =
      typeof body?.formLoadedAt === "number" ? body.formLoadedAt : Number(body?.formLoadedAt);
    if (Number.isFinite(formLoadedAt) && Date.now() - formLoadedAt < MIN_FORM_FILL_MS) {
      await recordSecurityEvent({
        type: "BOT_TIMING",
        severity: "MEDIUM",
        meta,
        path: "/api/contact",
        details: `Form submitted too quickly (${Math.max(0, Date.now() - formLoadedAt)}ms)`,
      });
      return NextResponse.json(
        { error: "Please take a moment before submitting your message." },
        { status: 400 }
      );
    }

    const rawName = typeof body?.name === "string" ? body.name.trim() : "";
    const rawEmail = typeof body?.email === "string" ? body.email.trim() : "";
    const rawSubject = typeof body?.subject === "string" ? body.subject.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    // 6. Header / control-character injection check
    if (
      CONTROL_CHAR_REGEX.test(rawName) ||
      CONTROL_CHAR_REGEX.test(rawEmail) ||
      CONTROL_CHAR_REGEX.test(rawSubject)
    ) {
      await recordSecurityEvent({
        type: "HEADER_INJECTION",
        severity: "HIGH",
        meta,
        path: "/api/contact",
        details: "Blocked control characters / newline injection in contact headers",
      });
      return NextResponse.json({ error: "Invalid characters in form fields." }, { status: 400 });
    }

    if (!rawName || !rawEmail || !rawSubject || !message) {
      return NextResponse.json(
        { error: "All fields (name, email, subject, message) are required." },
        { status: 400 }
      );
    }

    if (
      rawName.length < 2 ||
      rawName.length > 80 ||
      rawEmail.length > 120 ||
      !EMAIL_REGEX.test(rawEmail) ||
      rawSubject.length < 2 ||
      rawSubject.length > 160 ||
      message.length < 5 ||
      message.length > 3000
    ) {
      return NextResponse.json(
        {
          error:
            "Please provide a valid email and keep fields within allowed lengths (message 5–3000 chars).",
        },
        { status: 400 }
      );
    }

    const created = await prisma.contactMessage.create({
      data: {
        name: rawName,
        email: rawEmail.toLowerCase(),
        subject: rawSubject,
        message,
        ipHash: meta.ipHash,
      },
      select: { id: true, createdAt: true },
    });

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { error: "Unable to save message right now. Please email directly." },
      { status: 500 }
    );
  }
}
