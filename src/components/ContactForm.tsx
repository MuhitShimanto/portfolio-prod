"use client";

import { useEffect, useRef, useState } from "react";
import { OsmoButton } from "@/components/OsmoButton";
import { PixelCheck } from "@/components/PixelIcons";

export function ContactForm() {
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadedAtRef = useRef<number>(0);

  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "",
  });

  useEffect(() => {
    loadedAtRef.current = Date.now();
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);

    setStatus("submitting");
    setErrorMsg("");
    const startedAt = Date.now();

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          formLoadedAt: loadedAtRef.current,
        }),
      });
      const data = await res.json();

      const elapsed = Date.now() - startedAt;
      if (elapsed < 600) {
        await new Promise((resolve) => setTimeout(resolve, 600 - elapsed));
      }

      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Failed to send message.");
        return;
      }

      setStatus("success");
      setForm({ name: "", email: "", subject: "", message: "", website: "" });
      loadedAtRef.current = Date.now();
      resetTimerRef.current = setTimeout(() => {
        setStatus("idle");
      }, 3500);
    } catch {
      const elapsed = Date.now() - startedAt;
      if (elapsed < 600) {
        await new Promise((resolve) => setTimeout(resolve, 600 - elapsed));
      }
      setStatus("error");
      setErrorMsg("Network error. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-8">
      {/* Honeypot field for bot defense */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block font-mono text-[11px] text-[#5A564E] uppercase"
          >
            Name
          </label>
          <input
            id="contact-name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Alex Rivera"
            className="w-full rounded-xl border border-[#0B0B0B]/12 bg-[#F5F0E6]/85 px-4 py-3 text-sm text-[#0B0B0B] placeholder:text-[#8C877D] transition-colors focus:border-[#455CE9] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#455CE9]/20 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block font-mono text-[11px] text-[#5A564E] uppercase"
          >
            Email
          </label>
          <input
            id="contact-email"
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="alex@company.com"
            className="w-full rounded-xl border border-[#0B0B0B]/12 bg-[#F5F0E6]/85 px-4 py-3 text-sm text-[#0B0B0B] placeholder:text-[#8C877D] transition-colors focus:border-[#455CE9] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#455CE9]/20 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="mb-1.5 block font-mono text-[11px] text-[#5A564E] uppercase"
        >
          Subject
        </label>
        <input
          id="contact-subject"
          required
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          placeholder="Role opportunity / Project inquiry"
          className="w-full rounded-xl border border-[#0B0B0B]/12 bg-[#F5F0E6]/85 px-4 py-3 text-sm text-[#0B0B0B] placeholder:text-[#8C877D] transition-colors focus:border-[#455CE9] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#455CE9]/20 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block font-mono text-[11px] text-[#5A564E] uppercase"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          required
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Tell me about the role, project, or timeline..."
          className="w-full rounded-xl border border-[#0B0B0B]/12 bg-[#F5F0E6]/85 px-4 py-3 text-sm text-[#0B0B0B] placeholder:text-[#8C877D] transition-colors focus:border-[#455CE9] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#455CE9]/20 focus:outline-none"
        />
      </div>

      {status === "error" && (
        <div className="rounded-xl border border-red-600/25 bg-red-500/10 px-4 py-2.5 font-mono text-xs text-red-800">
          {errorMsg}
        </div>
      )}
      {status === "success" && (
        <div className="rounded-xl border border-emerald-600/25 bg-emerald-500/10 px-4 py-2.5 font-mono text-xs font-medium text-emerald-900">
          Message received — I&apos;ll get back to you shortly.
        </div>
      )}

      <div className="pt-2">
        <OsmoButton
          type="submit"
          disabled={status === "submitting"}
          variant={status === "success" ? "success" : "primary"}
          icon={
            status === "submitting" || status === "success" ? "none" : "right"
          }
          startIcon={
            status === "submitting" ? (
              <svg
                className="h-3.5 w-3.5 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <path
                  className="opacity-90"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                />
              </svg>
            ) : status === "success" ? (
              <PixelCheck className="h-4 w-4 shrink-0" />
            ) : undefined
          }
        >
          {status === "submitting"
            ? "Sending..."
            : status === "success"
              ? "Message Sent"
              : "Send Message"}
        </OsmoButton>
      </div>
    </form>
  );
}
