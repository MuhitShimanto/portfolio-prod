"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIntro } from "@/components/IntroContext";
import { OsmoButton } from "@/components/OsmoButton";
import type { PortfolioPayload } from "@/lib/portfolio-data";

gsap.registerPlugin(ScrollTrigger);

interface HeroBentoProps {
  profile: PortfolioPayload["profile"];
  featuredProject?: PortfolioPayload["projects"][number];
}

function BangladeshFlag() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6 shrink-0 rounded-full"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="12" fill="#006A4E" />
      <circle cx="11" cy="12" r="5" fill="#F42A41" />
    </svg>
  );
}

const PIXEL_STEP_BARS = [
  "h-3 w-8",
  "h-7 w-8",
  "h-5 w-10",
  "h-9 w-8",
  "h-4 w-14",
  "h-8 w-8",
  "h-3 flex-1",
  "h-6 w-10",
  "h-10 w-8",
  "h-4 w-12",
  "h-7 w-8",
  "h-3 flex-1",
  "h-8 w-10",
  "h-5 w-8",
  "h-9 w-8",
  "h-3 w-12",
  "h-6 w-8",
];

export function HeroBento({ profile }: HeroBentoProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const { introReady } = useIntro();
  const [locHovered, setLocHovered] = useState(false);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!introReady || hasAnimated.current || !heroRef.current) return;
    hasAnimated.current = true;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      gsap.set(".hero-word, .hero-fade", { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-word",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.055,
          ease: "power3.out",
          clearProps: "transform",
        }
      );

      gsap.fromTo(
        ".hero-fade",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.09,
          delay: 0.22,
          ease: "power2.out",
          clearProps: "transform",
        }
      );

      if (portraitRef.current) {
        gsap.to(portraitRef.current, {
          y: 44,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, [introReady]);

  const words = profile.headline.split(" ");

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[94vh] flex-col justify-between overflow-hidden bg-[#0B0B0B] pt-28 pb-24 text-[#F5F0E6] sm:pt-36 sm:pb-28"
    >
      {/* Wider pixel dot-matrix grid */}
      <div className="bg-pixel-grid pointer-events-none absolute inset-0 opacity-45" />

      {/* Dennis-Snellenberg-inspired Side-Docked Animated Location Badge */}
      <div
        onMouseEnter={() => setLocHovered(true)}
        onMouseLeave={() => setLocHovered(false)}
        className="hero-fade fixed top-1/2 left-0 z-30 hidden -translate-y-1/2 cursor-default items-center gap-3 rounded-r-full border border-l-0 border-[#F5F0E6]/15 bg-[#141414]/90 py-2.5 pr-4 pl-5 opacity-0 backdrop-blur-md transition-all duration-300 hover:border-[#F5F0E6]/35 md:inline-flex"
      >
        <div className="flex flex-col leading-tight">
          <span className="font-mono text-[10px] tracking-wider text-[#A3A098] uppercase">
            Located in
          </span>
          <span
            className={`overflow-hidden font-mono text-xs font-medium text-[#F5F0E6] transition-all duration-300 ${
              locHovered ? "mt-0.5 max-h-5 max-w-[120px] opacity-100" : "max-h-0 max-w-0 opacity-0"
            }`}
          >
            Bangladesh
          </span>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5F0E6]/15 bg-[#0B0B0B] transition-transform duration-500 hover:rotate-12">
          <BangladeshFlag />
        </span>
      </div>

      {/* Centered, spacious portrait backdrop (strictly #0B0B0B behind it so edges never show) */}
      <div
        ref={portraitRef}
        className="hero-fade pointer-events-none relative mx-auto flex w-full max-w-[400px] justify-center opacity-0 sm:max-w-[440px]"
      >
        <Image
          src="/images/developer.webp"
          alt={`${profile.name} portrait`}
          width={760}
          height={950}
          priority
          className="portrait-dissolve h-auto w-full object-cover mix-blend-lighten select-none"
        />
      </div>

      {/* Spacious Editorial Foreground Overlay */}
      <div className="relative z-10 mx-auto -mt-20 w-full max-w-7xl px-4 sm:-mt-28 sm:px-8">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          {/* Left: Minimalist Headline & Role */}
          <div className="max-w-3xl">
            <p className="hero-fade mb-4 font-mono text-xs tracking-widest text-[#A3A098] uppercase opacity-0">
              {profile.name} — {profile.roleTitle}
            </p>

            <h1
              style={{ fontFamily: "var(--font-hero)" }}
              className="text-4xl leading-[1.02] font-semibold tracking-tight text-[#F5F0E6] sm:text-6xl lg:text-[68px]"
            >
              {words.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="hero-word mr-[0.24em] inline-block opacity-0"
                >
                  {word}
                </span>
              ))}
            </h1>
          </div>

          {/* Right: Minimal CTAs */}
          <div className="hero-fade flex flex-wrap items-center gap-3.5 opacity-0">
            <OsmoButton href="#projects" icon="down">
              Selected Work
            </OsmoButton>

            {profile.showBookingCta && profile.bookingUrl && (
              <OsmoButton
                href={profile.bookingUrl}
                target="_blank"
                rel="noreferrer"
                variant="outline"
                icon="upRight"
              >
                Book a Call
              </OsmoButton>
            )}
          </div>
        </div>
      </div>

      {/* Multi-Block Retro Pixel-Stepped Transition Edge into #F5F0E6 Cream */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-11 overflow-hidden"
      >
        <div className="mx-auto flex h-full max-w-7xl items-end gap-0 px-4 sm:px-8">
          {PIXEL_STEP_BARS.map((cls, idx) => (
            <div key={idx} className={`${cls} bg-[#F5F0E6]`} />
          ))}
        </div>
        <div className="absolute right-0 bottom-0 left-0 h-3 bg-[#F5F0E6]" />
      </div>
    </section>
  );
}
