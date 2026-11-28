"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OsmoButton } from "@/components/OsmoButton";
import { PixelArrowUpRight, PixelCorners } from "@/components/PixelIcons";
import type { PortfolioPayload } from "@/lib/portfolio-data";

gsap.registerPlugin(ScrollTrigger);

export function ContactSection({ profile }: { profile: PortfolioPayload["profile"] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  useEffect(() => {
    if (!sectionRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".contact-reveal", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Failed to send message.");
        return;
      }
      setStatus("success");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please try again.");
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="bg-pixel-grid-light border-b border-[#0B0B0B]/12 bg-[#EFE9DC] py-24 text-[#0B0B0B] sm:py-28"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="contact-reveal text-center">
          <p className="font-mono text-xs tracking-widest text-[#5A564E] uppercase">
            04 // Start a Conversation
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0B0B0B] sm:text-4xl">
            Let&apos;s build something fast.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#4A4740]">
            {profile.bio}
          </p>
        </div>

        {/* Centered Standalone SaaS Contact Card */}
        <div className="contact-reveal relative mt-10 border border-[#0B0B0B]/15 bg-[#FAF7F0] p-6 shadow-xs sm:p-10">
          <PixelCorners tone="light" />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] text-[#5A564E] uppercase">
                  Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Alex Rivera"
                  className="w-full border border-[#0B0B0B]/15 bg-[#F5F0E6] px-3.5 py-2.5 text-sm text-[#0B0B0B] placeholder:text-[#8C877D] focus:border-[#0B0B0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-mono text-[11px] text-[#5A564E] uppercase">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="alex@company.com"
                  className="w-full border border-[#0B0B0B]/15 bg-[#F5F0E6] px-3.5 py-2.5 text-sm text-[#0B0B0B] placeholder:text-[#8C877D] focus:border-[#0B0B0B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] text-[#5A564E] uppercase">
                Subject
              </label>
              <input
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="SaaS build / Senior Frontend role"
                className="w-full border border-[#0B0B0B]/15 bg-[#F5F0E6] px-3.5 py-2.5 text-sm text-[#0B0B0B] placeholder:text-[#8C877D] focus:border-[#0B0B0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] text-[#5A564E] uppercase">
                Message
              </label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell me about your timeline, stack, and goals..."
                className="w-full border border-[#0B0B0B]/15 bg-[#F5F0E6] px-3.5 py-2.5 text-sm text-[#0B0B0B] placeholder:text-[#8C877D] focus:border-[#0B0B0B] focus:outline-none"
              />
            </div>

            {status === "error" && (
              <p className="font-mono text-xs text-red-700">{errorMsg}</p>
            )}
            {status === "success" && (
              <p className="font-mono text-xs font-medium text-[#0B0B0B]">
                Message received — I&apos;ll get back to you shortly.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-6 pt-4">
              <OsmoButton type="submit" disabled={status === "submitting"}>
                {status === "submitting" ? "Sending..." : "Send Message"}
              </OsmoButton>

              {profile.showBookingCta && profile.bookingUrl && (
                <a
                  href={profile.bookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-[#4A4740] underline-offset-4 hover:text-[#0B0B0B] hover:underline"
                >
                  Or schedule a 20m intro
                  <PixelArrowUpRight className="h-3 w-3" />
                </a>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
