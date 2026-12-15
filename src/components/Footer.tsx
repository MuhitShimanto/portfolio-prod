import Link from "next/link";
import { LocalTime } from "@/components/LocalTime";
import { PixelArrowUpRight, PixelTerminal } from "@/components/PixelIcons";
import { normalizeMessengerUrl, normalizeWhatsappUrl } from "@/lib/contact-links";
import type { PortfolioPayload } from "@/lib/portfolio-data";
import { SITE_LEGAL_NAME, SITE_NAME } from "@/lib/site";

interface FooterProps {
  profile: PortfolioPayload["profile"];
  navItems: PortfolioPayload["navItems"];
  projects?: PortfolioPayload["projects"];
}

const WORDMARK_LETTERS = ["M", "U", "H", "I", "T"] as const;

export function Footer({ profile, navItems, projects = [] }: FooterProps) {
  return (
    <footer className="relative overflow-hidden bg-[#0B0B0B] text-[#F5F0E6]">
      {/* Subtle Pixel Dot-Matrix Backdrop */}
      <div
        aria-hidden="true"
        className="bg-pixel-grid pointer-events-none absolute inset-0 opacity-35"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-8 sm:pt-16 sm:pb-10">
        {/* Top 4-Column Utility Row */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & Availability */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center border border-[#F5F0E6]/20 bg-[#141414] text-[#F5F0E6]">
                <PixelTerminal className="h-3.5 w-3.5" />
              </span>
              <span className="font-mono text-xs font-semibold tracking-wider text-[#F5F0E6] uppercase">
                {profile.name}
              </span>
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A3A098]">
              {profile.roleTitle}. {profile.location}.
            </p>

            <a
              href={`mailto:${profile.email}`}
              className="mt-3 inline-block font-mono text-xs font-medium text-[#F5F0E6] underline underline-offset-4 transition-colors hover:text-[#455CE9]"
            >
              {profile.email}
            </a>

            {profile.showBookingCta && profile.bookingUrl && (
              <div className="mt-5">
                <a
                  href={profile.bookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#455CE9] px-4 py-2 font-mono text-xs font-medium text-[#F5F0E6] transition-colors hover:bg-[#364AD1]"
                >
                  Book a Call <PixelArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          {/* Column 2: Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] font-semibold tracking-widest text-[#6E6B64] uppercase">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    target={item.isExternal ? "_blank" : undefined}
                    rel={item.isExternal ? "noreferrer" : undefined}
                    className="inline-flex items-center gap-1 text-[#A3A098] transition-colors hover:text-[#F5F0E6]"
                  >
                    {item.label}
                    {item.isExternal && <PixelArrowUpRight className="h-3 w-3" />}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Case Studies */}
          <div className="lg:col-span-3">
            {projects.length > 0 && (
              <>
                <h3 className="font-mono text-[11px] font-semibold tracking-widest text-[#6E6B64] uppercase">
                  Case Studies
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {projects.map((project) => (
                    <li key={project.id}>
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 text-[#A3A098] transition-colors hover:text-[#F5F0E6]"
                      >
                        {project.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          {/* Column 4: Connect */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] font-semibold tracking-widest text-[#6E6B64] uppercase">
              Connect
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {profile.githubUrl && (
                <li>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="me noreferrer"
                    className="inline-flex items-center gap-1 text-[#A3A098] transition-colors hover:text-[#F5F0E6]"
                  >
                    GitHub <PixelArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
              )}
              {profile.linkedinUrl && (
                <li>
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="me noreferrer"
                    className="inline-flex items-center gap-1 text-[#A3A098] transition-colors hover:text-[#F5F0E6]"
                  >
                    LinkedIn <PixelArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
              )}
              {profile.twitterUrl && (
                <li>
                  <a
                    href={profile.twitterUrl}
                    target="_blank"
                    rel="me noreferrer"
                    className="inline-flex items-center gap-1 text-[#A3A098] transition-colors hover:text-[#F5F0E6]"
                  >
                    X / Twitter <PixelArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
              )}
              {profile.whatsappUrl && (
                <li>
                  <a
                    href={normalizeWhatsappUrl(profile.whatsappUrl, profile.name)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#A3A098] transition-colors hover:text-[#F5F0E6]"
                  >
                    WhatsApp <PixelArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
              )}
              {profile.messengerUrl && (
                <li>
                  <a
                    href={normalizeMessengerUrl(profile.messengerUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#A3A098] transition-colors hover:text-[#F5F0E6]"
                  >
                    Messenger <PixelArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Wordmark */}
        <div className="mt-14 sm:mt-20">
          <div aria-hidden="true" className="relative overflow-hidden pt-5 pb-1 select-none">
            <div
              style={{ fontFamily: "var(--font-hero)" }}
              className="flex w-full items-baseline justify-between pr-2 text-[clamp(4rem,17.5vw,16.5rem)] leading-[0.82] font-bold tracking-[-0.055em] text-[#F5F0E6]"
            >
              {WORDMARK_LETTERS.map((letter) => (
                <span
                  key={letter}
                  className="inline-block will-change-transform transition-[translate,transform,color] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-3 hover:text-[#455CE9]"
                >
                  {letter}
                </span>
              ))}
              <span className="inline-block text-[#455CE9] will-change-transform transition-[translate,transform] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-3">
                .
              </span>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0B0B0B] via-[#0B0B0B]/45 to-transparent" />
          </div>
        </div>

        {/* Bottom Copyright & Meta Strip */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-[#F5F0E6]/10 pt-6 font-mono text-xs text-[#A3A098] sm:flex-row">
          <span>© 2026 {SITE_LEGAL_NAME}.</span>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span>{profile.location}</span>
            <LocalTime />
          </div>
        </div>
      </div>
    </footer>
  );
}
