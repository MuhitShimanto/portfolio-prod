import { Calendar } from "lucide-react";
import {
  EmailLogo,
  MessengerLogo,
  WhatsAppLogo,
} from "@/components/ContactBrandLogos";
import { ContactFormLoader } from "@/components/ContactFormLoader";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { PixelArrowUpRight } from "@/components/PixelIcons";
import { ScrollReveal } from "@/components/ScrollReveal";
import {
  normalizeMessengerUrl,
  normalizeWhatsappUrl,
} from "@/lib/contact-links";
import type { PortfolioPayload } from "@/lib/portfolio-data";

export function ContactSection({
  profile,
}: {
  profile: PortfolioPayload["profile"];
}) {
  const whatsappHref = normalizeWhatsappUrl(profile.whatsappUrl, profile.name);
  const messengerHref = normalizeMessengerUrl(profile.messengerUrl);

  return (
    <section
      id="contact"
      className="bg-pixel-grid-light border-b border-[#0B0B0B]/12 bg-[#EFE9DC] py-24 text-[#0B0B0B] sm:py-28"
    >
      <ScrollReveal selector=".contact-reveal" stagger={0.06}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Minimal Header */}
          <div className="contact-reveal text-center">
            <h2
              style={{ fontFamily: "var(--font-hero)" }}
              className="text-4xl leading-[1.04] font-bold tracking-[-0.03em] text-[#0B0B0B] sm:text-5xl lg:text-6xl"
            >
              Let&apos;s build something fast
              <span className="text-[#455CE9]">.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#4A4740] sm:text-base">
              Reach out directly on your preferred platform, or send a message
              below.
            </p>
          </div>

          {/* 2-Column Split with Explicit OR Divider */}
          <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,5fr)_auto_minmax(0,7fr)] lg:items-stretch lg:gap-8">
            {/* Track 1 — Direct Apps Card */}
            <div className="contact-reveal">
              <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] shadow-[0_20px_50px_-24px_rgba(11,11,11,0.14)] ring-1 ring-inset ring-white/80">
                <div className="flex items-center justify-between border-b border-[#0B0B0B]/8 px-6 py-4 font-mono text-[11px] uppercase">
                  <span className="font-medium tracking-widest text-[#4A4740]">
                    Direct apps
                  </span>
                  <span className="text-[10px] tracking-wider text-[#6E6B64]">
                    Opens directly
                  </span>
                </div>

                <div className="flex flex-1 flex-col divide-y divide-[#0B0B0B]/8">
                  {/* WhatsApp */}
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex flex-1 items-center justify-between gap-4 px-6 py-4.5 transition-colors duration-200 hover:bg-white/75"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <WhatsAppLogo className="h-10 w-10 shrink-0 transition-transform duration-200 group-hover:scale-105" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <p className="font-hero text-base font-bold text-[#0B0B0B]">
                            WhatsApp
                          </p>
                          <span className="font-mono text-[11px] text-[#6E6B64]">
                            · ~20m
                          </span>
                        </div>
                        <p className="text-xs text-[#5A564E]">Opens WhatsApp</p>
                      </div>
                    </div>
                    <PixelArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5A564E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0B0B0B]" />
                  </a>

                  {/* Messenger */}
                  <a
                    href={messengerHref}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex flex-1 items-center justify-between gap-4 px-6 py-4.5 transition-colors duration-200 hover:bg-white/75"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <MessengerLogo className="h-10 w-10 shrink-0 transition-transform duration-200 group-hover:scale-105" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <p className="font-hero text-base font-bold text-[#0B0B0B]">
                            Messenger
                          </p>
                          <span className="font-mono text-[11px] text-[#6E6B64]">
                            · ~20m
                          </span>
                        </div>
                        <p className="text-xs text-[#5A564E]">
                          Opens Messenger
                        </p>
                      </div>
                    </div>
                    <PixelArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5A564E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0B0B0B]" />
                  </a>

                  {/* Email */}
                  <div className="flex flex-1 items-center justify-between gap-3 px-6 py-4.5 transition-colors duration-200 hover:bg-white/75">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <EmailLogo className="h-10 w-10 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <p className="font-hero text-base font-bold text-[#0B0B0B]">
                            Email
                          </p>
                          <span className="font-mono text-[11px] text-[#6E6B64]">
                            · ~12h
                          </span>
                        </div>
                        <a
                          href={`mailto:${profile.email}`}
                          className="block truncate font-mono text-xs text-[#5A564E] underline-offset-2 hover:text-[#0B0B0B] hover:underline"
                        >
                          {profile.email}
                        </a>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <CopyEmailButton email={profile.email} />

                      <a
                        href={`mailto:${profile.email}`}
                        aria-label="Open mail client"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#0B0B0B]/12 bg-[#0B0B0B] text-[#F5F0E6] transition-colors hover:bg-[#455CE9]"
                      >
                        <PixelArrowUpRight className="h-3 w-3" />
                      </a>
                    </div>
                  </div>

                  {/* Schedule a 20m intro */}
                  {profile.showBookingCta && profile.bookingUrl && (
                    <a
                      href={profile.bookingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex flex-1 items-center justify-between gap-4 px-6 py-4.5 transition-colors duration-200 hover:bg-white/75"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#0B0B0B]/12 bg-[#F5F0E6] text-[#455CE9] transition-transform duration-200 group-hover:scale-105">
                          <Calendar className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-hero text-base font-bold text-[#0B0B0B]">
                            Schedule a 20m intro
                          </p>
                          <p className="text-xs text-[#5A564E]">
                            Book on calendar
                          </p>
                        </div>
                      </div>
                      <PixelArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#5A564E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0B0B0B]" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Track 2 — Responsive OR Separator */}
            <div aria-hidden="true" className="flex items-center justify-center">
              <div className="flex w-full items-center gap-4 py-1 lg:hidden">
                <span className="h-px flex-1 bg-[#0B0B0B]/12" />
                <span className="font-mono text-[11px] font-medium tracking-widest text-[#6E6B64] uppercase">
                  or
                </span>
                <span className="h-px flex-1 bg-[#0B0B0B]/12" />
              </div>
              <div className="hidden h-full lg:flex lg:flex-col lg:items-center lg:justify-center lg:gap-3 lg:py-4">
                <span className="w-px flex-1 bg-[#0B0B0B]/12" />
                <span className="font-mono text-[11px] font-medium tracking-widest text-[#6E6B64] uppercase">
                  or
                </span>
                <span className="w-px flex-1 bg-[#0B0B0B]/12" />
              </div>
            </div>

            {/* Track 3 — Contact Form Card */}
            <div className="contact-reveal">
              <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#0B0B0B]/10 bg-[#FAF7F0] shadow-[0_20px_50px_-24px_rgba(11,11,11,0.14)] ring-1 ring-inset ring-white/80">
                <div className="flex items-center justify-between border-b border-[#0B0B0B]/8 px-6 py-4 font-mono text-[11px] uppercase sm:px-8">
                  <span className="font-medium tracking-widest text-[#4A4740]">
                    Contact form
                  </span>
                  <span className="text-[10px] tracking-wider text-[#6E6B64]">
                    ~24h reply
                  </span>
                </div>

                <ContactFormLoader />
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
