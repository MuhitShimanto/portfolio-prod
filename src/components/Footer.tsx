import { LocalTime } from "@/components/LocalTime";
import { PixelArrowUpRight, PixelTerminal } from "@/components/PixelIcons";
import { normalizeMessengerUrl, normalizeWhatsappUrl } from "@/lib/contact-links";
import type { PortfolioPayload } from "@/lib/portfolio-data";

interface FooterProps {
  profile: PortfolioPayload["profile"];
  navItems: PortfolioPayload["navItems"];
}

export function Footer({ profile, navItems }: FooterProps) {
  return (
    <footer className="bg-[#FAF7F0] text-[#0B0B0B]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center border border-[#0B0B0B]/20 bg-[#0B0B0B] text-[#F5F0E6]">
                <PixelTerminal className="h-3.5 w-3.5" />
              </span>
              <span className="font-mono text-xs font-semibold tracking-wider uppercase">
                {profile.name}
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#4A4740]">
              {profile.roleTitle}. {profile.location}.
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-3 inline-block font-mono text-xs font-medium text-[#0B0B0B] underline underline-offset-4"
            >
              {profile.email}
            </a>
          </div>

          {/* Column 2: Navigation */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] font-semibold tracking-widest text-[#5A564E] uppercase">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    target={item.isExternal ? "_blank" : undefined}
                    rel={item.isExternal ? "noreferrer" : undefined}
                    className="inline-flex items-center gap-1 text-[#4A4740] transition-colors hover:text-[#0B0B0B]"
                  >
                    {item.label}
                    {item.isExternal && <PixelArrowUpRight className="h-3 w-3" />}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Connect */}
          <div className="lg:col-span-4">
            <h3 className="font-mono text-[11px] font-semibold tracking-widest text-[#5A564E] uppercase">
              Connect
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {profile.githubUrl && (
                <li>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#4A4740] hover:text-[#0B0B0B]"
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
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#4A4740] hover:text-[#0B0B0B]"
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
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#4A4740] hover:text-[#0B0B0B]"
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
                    className="inline-flex items-center gap-1 text-[#4A4740] hover:text-[#0B0B0B]"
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
                    className="inline-flex items-center gap-1 text-[#4A4740] hover:text-[#0B0B0B]"
                  >
                    Messenger <PixelArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
              )}
              {profile.showBookingCta && profile.bookingUrl && (
                <li>
                  <a
                    href={profile.bookingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#0B0B0B] hover:underline"
                  >
                    Book a Call <PixelArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#0B0B0B]/10 pt-6 font-mono text-xs text-[#5A564E] sm:flex-row">
          <span>
            © 2026 {profile.name}.
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span>{profile.location}</span>
            <LocalTime />
          </span>
        </div>
      </div>
    </footer>
  );
}
