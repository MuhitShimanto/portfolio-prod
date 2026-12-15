"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OsmoButton } from "@/components/OsmoButton";
import { PixelArrowUp, PixelMessage } from "@/components/PixelIcons";
import { TechLogo } from "@/components/TechLogos";
import type { PortfolioPayload } from "@/lib/portfolio-data";
import { SITE_NAME } from "@/lib/site";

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
    posClass: "top-[10%] -left-10 lg:-left-16 -rotate-6",
  },
  {
    name: "Java",
    posClass: "top-[38%] -left-22 lg:-left-30 rotate-3",
  },
  {
    name: "Docker",
    posClass: "top-[66%] -left-12 lg:-left-18 -rotate-3",
  },
  {
    name: "Next.js",
    posClass: "top-[5%] -right-10 lg:-right-16 rotate-6",
  },
  {
    name: "Python",
    posClass: "top-[48%] -right-22 lg:-right-30 -rotate-3",
  },
  {
    name: "PostgreSQL",
    posClass: "top-[70%] -right-12 lg:-right-18 rotate-3",
  },
] as const;

export function HeroBento({ profile }: HeroBentoProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const bobTweenRef = useRef<gsap.core.Tween | null>(null);
  const [heroOut, setHeroOut] = useState(false);
  const [contactInView, setContactInView] = useState(false);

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

  // Pause floating icon bob when hero is offscreen or tab is hidden
  useEffect(() => {
    const syncBobState = () => {
      const tween = bobTweenRef.current;
      if (!tween) return;
      if (heroOut || document.hidden) {
        tween.pause();
      } else {
        tween.resume();
      }
    };

    syncBobState();
    document.addEventListener("visibilitychange", syncBobState);
    return () => document.removeEventListener("visibilitychange", syncBobState);
  }, [heroOut]);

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

    const onVisibility = () => {
      if (document.hidden) tween.pause();
      else tween.resume();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      tween.kill();
    };
  }, [heroOut, contactInView]);

  useEffect(() => {
    if (!heroRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // Animate headline words via translateY inside overflow-hidden clip (stays opacity:1 for LCP)
      gsap.from(".hero-word", {
        yPercent: 105,
        duration: 0.72,
        stagger: 0.045,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".hero-rise", {
        y: 14,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform",
      });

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

      bobTweenRef.current = gsap.to(".hero-float-bob", {
        y: (i) => (i % 2 === 0 ? -10 : 10),
        rotation: (i) => (i % 2 === 0 ? "+=4" : "-=4"),
        duration: (i) => 1.8 + i * 0.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, heroRef);

    return () => {
      bobTweenRef.current = null;
      ctx.revert();
    };
  }, []);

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
  const showDockedContact = heroOut && !contactInView;

  return (
    <section
      ref={heroRef}
      id="top"
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#010101] pt-16 pb-20 text-[#F5F0E6] sm:pt-20 sm:pb-24"
    >
      {/* Wider pixel dot-matrix grid */}
      <div className="bg-pixel-grid pointer-events-none absolute inset-0 opacity-40" />

      {/* Bottom-Right Floating Action Dock (Message appears past Hero & hides in Contact; Top appears past Hero) */}
      <div className="fixed right-5 bottom-5 z-30 flex flex-col items-center sm:right-8 sm:bottom-8">
        <div
          className={`transition-[max-height,margin,opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            showDockedContact
              ? "mb-3 max-h-12 translate-y-0 scale-100 opacity-100"
              : "pointer-events-none mb-0 max-h-0 translate-y-3 scale-75 opacity-0"
          }`}
        >
          <a
            href="#contact"
            aria-label="Send a message"
            title="Send a message"
            tabIndex={showDockedContact ? 0 : -1}
            aria-hidden={!showDockedContact}
            className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-[#455CE9]/50 bg-[#0B0B0B] text-[#F5F0E6] shadow-lg transition-[transform,background-color,border-color] duration-300 ease-out hover:scale-110 hover:border-[#455CE9] hover:bg-[#455CE9]"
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
          </a>
        </div>

        <a
          href="#top"
          aria-label="Back to top"
          title="Back to top"
          tabIndex={heroOut ? 0 : -1}
          aria-hidden={!heroOut}
          className={`group flex h-12 w-12 items-center justify-center rounded-full border border-[#F5F0E6]/20 bg-[#0B0B0B] text-[#F5F0E6] shadow-lg transition-[transform,opacity,background-color,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:border-[#455CE9] hover:bg-[#455CE9] ${
            heroOut
              ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
              : "pointer-events-none translate-y-6 scale-80 opacity-0"
          }`}
        >
          <PixelArrowUp className="h-4 w-4 transition-transform duration-300 ease-out group-hover:-translate-y-0.5" />
        </a>
      </div>

      {/* Centered, spacious portrait backdrop (baked radial dissolve to #010101 — no blend/mask cost) */}
      <div
        ref={portraitRef}
        className="pointer-events-none relative mx-auto flex w-full max-w-[400px] flex-col items-center sm:max-w-[440px] sm:flex-row sm:justify-center"
      >
        {/* Symmetric Halo Arc Tech Stack Icons (draggable + water-ripple hover) */}
        {HERO_FLOATING_ICONS.map((item) => (
          <div
            key={item.name}
            title={`${item.name} (drag me)`}
            onMouseEnter={(e) => handleIconRipple(e.currentTarget)}
            onPointerDown={handleIconPointerDown}
            className={`hero-float-icon pointer-events-auto absolute z-20 hidden cursor-grab touch-none select-none active:cursor-grabbing md:block ${item.posClass}`}
          >
            <div className="hero-float-bob relative flex h-12 w-12 items-center justify-center rounded-full border border-[#F5F0E6]/15 bg-[#141414] p-2.5 text-[#F5F0E6] shadow-[0_0_24px_rgba(245,240,230,0.08)] transition-[border-color,box-shadow] duration-300 hover:border-[#F5F0E6]/35 hover:shadow-[0_0_28px_rgba(245,240,230,0.16)] lg:h-14 lg:w-14">
              <span
                aria-hidden="true"
                className="ripple-ring pointer-events-none absolute inset-0 rounded-full border border-[#455CE9]/75 opacity-0"
              />
              <span
                aria-hidden="true"
                className="ripple-ring pointer-events-none absolute inset-0 rounded-full border border-[#F5F0E6]/40 opacity-0"
              />
              <TechLogo
                name={item.name}
                className="pointer-events-none relative z-10 h-full w-full select-none"
              />
            </div>
          </div>
        ))}

        <div className="relative z-20 mt-8 mb-2 w-full px-4 text-right sm:absolute sm:top-1/4 sm:right-0 sm:mt-0 sm:mb-0 sm:w-auto sm:translate-x-3/4 sm:px-0">
          <h1
            style={{ fontFamily: "var(--font-hero)" }}
            className="text-4xl leading-[1.02] font-semibold tracking-tight whitespace-nowrap text-[#F5F0E6] sm:text-6xl lg:text-[68px]"
          >
            Hi, I am <span className="italic text-[#455CE9]">{profile.name}</span>
          </h1>
          <p className="mt-2 font-mono text-xs tracking-widest text-[#A3A098] uppercase sm:mt-3">
            {profile.roleTitle}
          </p>
        </div>
        <Image
          src="/images/developer.webp"
          alt={`${SITE_NAME} — ${profile.roleTitle} in Bangladesh`}
          width={880}
          height={1169}
          sizes="(max-width: 640px) 400px, 440px"
          preload
          className="h-auto w-full object-cover select-none"
        />
      </div>

      {/* Spacious Editorial Foreground Overlay */}
      <div className="relative z-10 mx-auto -mt-12 w-full max-w-7xl px-4 sm:-mt-16 sm:px-8">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          {/* Left: Minimalist Headline */}
          <div className="max-w-3xl">
            <h2
              style={{ fontFamily: "var(--font-hero)" }}
              className="text-4xl leading-[1.02] font-semibold tracking-tight text-[#F5F0E6] sm:text-6xl lg:text-[68px]"
            >
              {words.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="mr-[0.24em] inline-block overflow-hidden pb-[0.06em] align-bottom"
                >
                  <span className="hero-word inline-block">{word}</span>
                </span>
              ))}
            </h2>
          </div>

          {/* Right: Minimal CTAs */}
          <div className="hero-rise flex flex-wrap items-center gap-3.5">
            <OsmoButton href="#projects" variant="outline" icon="down">
              Selected Work
            </OsmoButton>

            <div
              className={`inline-flex items-center transition-[transform,opacity] duration-300 ease-out ${
                heroOut
                  ? "translate-y-2 scale-92 opacity-0"
                  : "translate-y-0 scale-100 opacity-100"
              }`}
            >
              <span className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full border border-[#F5F0E6]/20 bg-[#121212]">
                <BangladeshFlag />
              </span>
              <span className="flex h-[50px] items-center rounded-full border border-[#F5F0E6]/20 bg-[#121212] px-5 text-sm font-semibold whitespace-nowrap text-[#F5F0E6]">
                Bangladesh
              </span>
            </div>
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
