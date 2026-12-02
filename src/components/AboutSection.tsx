import type { ReactNode } from "react";
import { FileText } from "lucide-react";
import { AboutCardDeck, type CapabilityItem } from "@/components/AboutCardDeck";
import { OsmoButton } from "@/components/OsmoButton";
import { ScrollReveal } from "@/components/ScrollReveal";
import type { PortfolioPayload } from "@/lib/portfolio-data";

const CAPABILITIES: CapabilityItem[] = [
  {
    number: "01",
    tag: "UI → API → DB",
    title: "End-to-End Ownership",
    image: "/images/about/fullstack.webp",
    alt: "Layered frosted glass interface panels representing full-stack web engineering",
    description:
      "From responsive UI and tactile motion to RBAC portals, REST APIs, and PostgreSQL schemas—one engineer, zero handoff friction.",
  },
  {
    number: "02",
    tag: "LLM & WORKFLOWS",
    title: "AI-Native Engineering",
    image: "/images/about/ai-native.webp",
    alt: "Luminous glass prisms and ceramic spheres representing AI-native engineering",
    description:
      "Integrating LLMs, structured AI workflows, and intelligent automation into real products—plus AI-accelerated delivery that ships faster without sacrificing code quality.",
  },
  {
    number: "03",
    tag: "SCALE & PAYMENTS",
    title: "Production-Grade Systems",
    image: "/images/about/systems.webp",
    alt: "Precision modular titanium and cobalt architectural blocks representing backend systems",
    description:
      "Type-safe codebases, atomic database transactions, caching, and payment gateways built to handle real users cleanly.",
  },
];

const DEFAULT_HOOK =
  "I design and ship ==production-ready web products== and ==AI-powered features== end to end—combining ==fast Next.js interfaces== with ==resilient PostgreSQL backends==, auth, and payments.";

const MARK_CLASS =
  "rounded-[5px] bg-[#455CE9]/15 px-1.5 py-0.5 text-[#0B0B0B] box-decoration-clone";

const FALLBACK_HIGHLIGHT_RE =
  /(production-ready web products|AI-powered features|AI-powered|fast Next\.js interfaces|resilient PostgreSQL backends|sub-second web applications|product design|systems engineering|resilient APIs)/gi;

function renderHighlightedText(text: string): ReactNode {
  if (/==[^=]+==/.test(text)) {
    return text.split(/(==[^=]+==)/g).map((part, idx) =>
      /^==.+==$/.test(part) ? (
        <mark key={idx} className={MARK_CLASS}>
          {part.slice(2, -2)}
        </mark>
      ) : (
        part
      )
    );
  }

  return text.split(FALLBACK_HIGHLIGHT_RE).map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={idx} className={MARK_CLASS}>
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function AboutSection({
  profile,
}: {
  profile: PortfolioPayload["profile"];
}) {
  const resumeHref = profile.resumeUrl?.trim() || "";
  const hasResume = Boolean(resumeHref && resumeHref !== "#");
  const hookCopy = profile.bio.trim() || DEFAULT_HOOK;

  const signalItems = [
    { label: "PRIMARY FOCUS", value: "Full-Stack & AI-Powered Apps" },
    { label: "CORE STACK", value: "Next.js · TS · PostgreSQL · AI" },
    { label: "LOCATION & MODE", value: profile.location || "Remote · GMT+6" },
    { label: "RESPONSE TIME", value: "< 24 Hours" },
  ];

  return (
    <section
      id="about"
      className="relative border-b border-[#0B0B0B]/10 bg-[#F5F0E6] py-20 text-[#0B0B0B] sm:py-28"
    >
      <ScrollReveal selector=".about-reveal" stagger={0.05}>
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          {/* Header Row */}
          <div className="about-reveal">
            <h2
              style={{ fontFamily: "var(--font-hero)" }}
              className="text-4xl leading-[1.04] font-bold tracking-[-0.03em] text-[#0B0B0B] sm:text-5xl lg:text-6xl"
            >
              Why Work With Me<span className="text-[#455CE9]">.</span>
            </h2>
          </div>

          {/* 2-Column Editorial Split: Hook + CardSwap Deck Island */}
          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Left Column: Instant Positioning & Action */}
            <div className="lg:col-span-6">
              <p
                style={{ fontFamily: "var(--font-hero)" }}
                className="about-reveal text-2xl leading-[1.28] font-semibold tracking-[-0.02em] text-[#0B0B0B] sm:text-3xl lg:text-[34px]"
              >
                {renderHighlightedText(hookCopy)}
              </p>

              {profile.subheadline.trim().length > 0 && (
                <p className="about-reveal mt-5 max-w-2xl text-base leading-relaxed text-[#4A4740] sm:text-lg">
                  {profile.subheadline}
                </p>
              )}

              <div className="about-reveal mt-8 flex flex-wrap items-center gap-3.5">
                {hasResume ? (
                  <>
                    <OsmoButton
                      href={resumeHref}
                      target="_blank"
                      rel="noreferrer"
                      variant="primary"
                      size="lg"
                      icon="upRight"
                      startIcon={<FileText className="h-4 w-4 shrink-0" />}
                    >
                      View Resume
                    </OsmoButton>

                    <OsmoButton
                      href="#contact"
                      variant="cream"
                      size="lg"
                      icon="message"
                    >
                      Start a Chat
                    </OsmoButton>
                  </>
                ) : (
                  <>
                    <OsmoButton
                      href="#contact"
                      variant="primary"
                      size="lg"
                      icon="message"
                    >
                      Start a Chat
                    </OsmoButton>

                    <OsmoButton
                      href="#projects"
                      variant="cream"
                      size="lg"
                      icon="down"
                    >
                      Explore Work
                    </OsmoButton>
                  </>
                )}
              </div>
            </div>

            {/* Right Column: CardSwap Deck (dynamically loaded client island) */}
            <div className="lg:col-span-6">
              <div className="about-reveal relative flex h-[430px] w-full items-center justify-center overflow-hidden rounded-3xl border border-[#0B0B0B]/10 bg-[#EFE9DC]/65 ring-1 ring-inset ring-white/60 sm:h-[465px]">
                <span className="pointer-events-none absolute top-4 left-5 z-40 font-mono text-[10px] tracking-widest text-[#5A564E] uppercase">
                  DRAG OR CLICK TO SWAP
                </span>

                <AboutCardDeck items={CAPABILITIES} />
              </div>
            </div>
          </div>

          {/* Bottom Credibility & Logistics Signal Strip */}
          <div className="about-reveal mt-14 border-t border-[#0B0B0B]/12 pt-8">
            <div className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4 lg:gap-x-0 lg:divide-x lg:divide-[#0B0B0B]/10">
              {signalItems.map((item) => (
                <div
                  key={item.label}
                  className="lg:px-6 lg:first:pl-0 lg:last:pr-0"
                >
                  <p className="font-mono text-[11px] font-medium tracking-widest text-[#5A564E] uppercase">
                    {item.label}
                  </p>
                  <p className="mt-1.5 font-hero text-base font-bold tracking-tight text-[#0B0B0B] sm:text-lg">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
