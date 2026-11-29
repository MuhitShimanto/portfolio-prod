"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { useIntro } from "@/components/IntroContext";
import { OsmoButton } from "@/components/OsmoButton";
import { PixelMessage } from "@/components/PixelIcons";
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
  "h-0 flex-1",
  "h-6 w-10",
  "h-10 w-8",
  "h-4 w-12",
  "h-7 w-8",
  "h-0 flex-1",
  "h-8 w-10",
  "h-5 w-8",
  "h-9 w-8",
  "h-3 w-12",
  "h-6 w-8",
];

const HERO_FLOATING_ICONS = [
  {
    name: "JavaScript",
    src: "https://img.icons8.com/color/96/javascript--v1.png",
    posClass: "top-[10%] -left-10 lg:-left-16 -rotate-6",
  },
  {
    name: "Java",
    src: "https://img.icons8.com/color/96/java-coffee-cup-logo--v1.png",
    posClass: "top-[38%] -left-22 lg:-left-30 rotate-3",
  },
  {
    name: "Docker",
    src: "https://img.icons8.com/color/96/docker.png",
    posClass: "top-[66%] -left-12 lg:-left-18 -rotate-3",
  },
  {
    name: "Next.js",
    src: "https://img.icons8.com/color/96/nextjs.png",
    posClass: "top-[5%] -right-10 lg:-right-16 rotate-6",
  },
  {
    name: "Python",
    src: "https://img.icons8.com/color/96/python--v1.png",
    posClass: "top-[48%] -right-22 lg:-right-30 -rotate-3",
  },
  {
    name: "PostgreSQL",
    src: "https://img.icons8.com/color/96/postgreesql.png",
    posClass: "top-[70%] -right-12 lg:-right-18 rotate-3",
  },
] as const;

export function HeroBento({ profile }: HeroBentoProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const { introReady } = useIntro();
  const [heroOut, setHeroOut] = useState(false);
  const [contactInView, setContactInView] = useState(false);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    const heroObs = new IntersectionObserver(
      ([entry]) => {
        setHeroOut(!entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    heroObs.observe(heroEl);

    const contactEl = document.getElementById("contact");
    let contactObs: IntersectionObserver | null = null;
    if (contactEl) {
      contactObs = new IntersectionObserver(
        ([entry]) => {
          setContactInView(entry.isIntersecting);
        },
        { threshold: 0.15 }
      );
      contactObs.observe(contactEl);
    }

    return () => {
      heroObs.disconnect();
      contactObs?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!heroOut || contactInView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tween = gsap.fromTo(
      ".msg-pulse-ring",
      { scale: 1, opacity: 0.6 },
      {
        scale: 1.9,
        opacity: 0,
        duration: 2.6,
        stagger: { each: 1.3, repeat: -1 },
        ease: "power2.out",
      }
    );

    return () => {
      tween.kill();
    };
  }, [heroOut, contactInView]);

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

      gsap.to(".hero-float-bob", {
        y: (i) => (i % 2 === 0 ? -12 : 12),
        rotation: (i) => (i % 2 === 0 ? "+=5" : "-=5"),
        duration: (i) => 1.7 + i * 0.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, heroRef);

    return () => ctx.revert();
  }, [introReady]);

  const handleIconRipple = (el: HTMLDivElement, force = false) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.dataset.dragging === "true") return;

    const now = Date.now();
    const last = Number(el.dataset.lastRipple ?? "0");
    if (!force && now - last < 1400) return;
    el.dataset.lastRipple = String(now);

    const rings = el.querySelectorAll<HTMLElement>(".ripple-ring");
    gsap.killTweensOf(rings);
    gsap.fromTo(
      rings,
      { scale: 0.9, opacity: 0.55 },
      {
        scale: 2.25,
        opacity: 0,
        duration: 1.25,
        stagger: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      }
    );
  };

  const handleIconPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    el.dataset.dragging = "true";
    gsap.killTweensOf(el);

    const startX = e.clientX - (Number(gsap.getProperty(el, "x")) || 0);
    const startY = e.clientY - (Number(gsap.getProperty(el, "y")) || 0);

    const onMove = (moveEvent: PointerEvent) => {
      gsap.set(el, {
        x: moveEvent.clientX - startX,
        y: moveEvent.clientY - startY,
        scale: 1.08,
      });
    };

    const onUp = () => {
      el.dataset.dragging = "false";
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);

      gsap.to(el, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.85,
        ease: "elastic.out(1, 0.5)",
        overwrite: "auto",
      });
      handleIconRipple(el, true);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
  };

  const words = profile.headline.split(" ");

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#0B0B0B] pt-16 pb-20 text-[#F5F0E6] sm:pt-20 sm:pb-24"
    >
      {/* Wider pixel dot-matrix grid */}
      <div className="bg-pixel-grid pointer-events-none absolute inset-0 opacity-45" />

      {/* Bottom-Right Floating Contact Icon (appears after scrolling past Hero, hides in Contact) */}
      <div className="fixed right-5 bottom-5 z-30 sm:right-8 sm:bottom-8">
        <AnimatePresence>
          {heroOut && !contactInView && (
            <motion.a
              key="docked-contact"
              href="#contact"
              aria-label="Send a message"
              title="Send a message"
              initial={{ y: 24, scale: 0.8, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 24, scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-[#455CE9]/50 bg-[#0B0B0B] text-[#F5F0E6] shadow-lg transition-all duration-300 hover:scale-110 hover:border-[#455CE9] hover:bg-[#455CE9]"
            >
              <span
                aria-hidden="true"
                className="msg-pulse-ring pointer-events-none absolute inset-0 rounded-full border border-[#455CE9]/75"
              />
              <span
                aria-hidden="true"
                className="msg-pulse-ring pointer-events-none absolute inset-0 rounded-full border border-[#455CE9]/45"
              />
              <PixelMessage className="relative z-10 h-5 w-5" />
            </motion.a>
          )}
        </AnimatePresence>
      </div>

      {/* Centered, spacious portrait backdrop (strictly #0B0B0B behind it so edges never show) */}
      <div
        ref={portraitRef}
        className="hero-fade pointer-events-none relative mx-auto flex w-full max-w-[400px] flex-col items-center opacity-0 sm:max-w-[440px] sm:flex-row sm:justify-center"
      >
        {/* Subtle dashed halo arc framing the portrait & tech badges */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 520"
          fill="none"
          className="pointer-events-none absolute top-1/2 left-1/2 hidden h-[112%] w-[142%] -translate-x-1/2 -translate-y-1/2 md:block"
        >
          <ellipse
            cx="300"
            cy="245"
            rx="265"
            ry="220"
            stroke="rgba(245, 240, 230, 0.1)"
            strokeWidth="1.25"
            strokeDasharray="4 7"
          />
          <ellipse
            cx="300"
            cy="245"
            rx="225"
            ry="185"
            stroke="rgba(69, 92, 233, 0.14)"
            strokeWidth="1"
            strokeDasharray="2 8"
          />
        </svg>

        {/* Symmetric Halo Arc Tech Stack Icons (draggable + water-ripple hover) */}
        {HERO_FLOATING_ICONS.map((item) => (
          <div
            key={item.name}
            title={`${item.name} (drag me)`}
            onMouseEnter={(e) => handleIconRipple(e.currentTarget)}
            onPointerDown={handleIconPointerDown}
            className={`hero-float-icon pointer-events-auto absolute z-20 hidden cursor-grab touch-none select-none active:cursor-grabbing md:block ${item.posClass}`}
          >
            <div className="hero-float-bob relative flex h-12 w-12 items-center justify-center rounded-2xl border border-[#F5F0E6]/15 bg-[#141414]/90 p-2.5 shadow-[0_0_24px_rgba(69,92,233,0.16)] backdrop-blur-sm transition-colors duration-300 hover:border-[#455CE9]/80 lg:h-14 lg:w-14">
              <span
                aria-hidden="true"
                className="ripple-ring pointer-events-none absolute inset-0 rounded-2xl border border-[#455CE9]/75 opacity-0"
              />
              <span
                aria-hidden="true"
                className="ripple-ring pointer-events-none absolute inset-0 rounded-2xl border border-[#F5F0E6]/40 opacity-0"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.name}
                draggable={false}
                className="pointer-events-none relative z-10 h-full w-full object-contain select-none"
                loading="lazy"
              />
            </div>
          </div>
        ))}

        <div className="relative z-20 mt-8 mb-2 w-full px-4 text-right sm:absolute sm:top-1/4 sm:right-0 sm:mt-0 sm:mb-0 sm:w-auto sm:translate-x-3/4 sm:px-0">
          <p
            style={{ fontFamily: "var(--font-hero)" }}
            className="text-4xl leading-[1.02] font-semibold tracking-tight whitespace-nowrap text-[#F5F0E6] sm:text-6xl lg:text-[68px]"
          >
            Hi, I am <span className="italic text-[#455CE9]">Muhit</span>
          </p>
          <p className="mt-2 font-mono text-xs tracking-widest text-[#A3A098] uppercase sm:mt-3">
            {profile.roleTitle}
          </p>
        </div>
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
      <div className="relative z-10 mx-auto -mt-12 w-full max-w-7xl px-4 sm:-mt-16 sm:px-8">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          {/* Left: Minimalist Headline */}
          <div className="max-w-3xl">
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
            <OsmoButton href="#projects" variant="outline" icon="down">
              Selected Work
            </OsmoButton>

            <motion.div
              animate={{
                opacity: heroOut ? 0 : 1,
                scale: heroOut ? 0.92 : 1,
                y: heroOut ? 8 : 0,
              }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center"
            >
              <span className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full border border-[#F5F0E6]/20 bg-[#121212]/90">
                <BangladeshFlag />
              </span>
              <span className="flex h-[50px] items-center rounded-full border border-[#F5F0E6]/20 bg-[#121212]/90 px-5 text-sm font-semibold whitespace-nowrap text-[#F5F0E6]">
                Bangladesh
              </span>
            </motion.div>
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
      </div>
    </section>
  );
}
