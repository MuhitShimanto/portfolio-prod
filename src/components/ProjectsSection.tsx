"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MagneticCircleButton } from "@/components/MagneticCircleButton";
import { PixelArrowUpRight } from "@/components/PixelIcons";
import type { PortfolioPayload } from "@/lib/portfolio-data";

gsap.registerPlugin(ScrollTrigger);

function resolvePreviewSrc(
  project: PortfolioPayload["projects"][number]
): string | null {
  const candidate = project.images?.[0] || project.imageUrl;
  if (!candidate) return null;
  if (candidate.startsWith("/") || candidate.startsWith("http")) {
    return candidate;
  }
  return null;
}

export function ProjectsSection({
  projects,
}: {
  projects: PortfolioPayload["projects"];
}) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [modal, setModal] = useState<{ active: boolean; index: number }>({
    active: false,
    index: 0,
  });

  const sectionRef = useRef<HTMLElement>(null);
  const modalWrapRef = useRef<HTMLDivElement>(null);
  const cursorWrapRef = useRef<HTMLDivElement>(null);
  const quickMoversRef = useRef<{
    xModal: gsap.QuickToFunc;
    yModal: gsap.QuickToFunc;
    xLabel: gsap.QuickToFunc;
    yLabel: gsap.QuickToFunc;
  } | null>(null);
  const moveListenerRef = useRef<((e: MouseEvent) => void) | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".proj-reveal");
      items.forEach((el, i) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.55,
          delay: i * 0.05,
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  // Initialize GPU transform quickTo functions once (x/y transforms only, no left/top layout thrash)
  useEffect(() => {
    const modalEl = modalWrapRef.current;
    const labelEl = cursorWrapRef.current;
    if (!modalEl || !labelEl) return;

    quickMoversRef.current = {
      xModal: gsap.quickTo(modalEl, "x", { duration: 0.65, ease: "power3" }),
      yModal: gsap.quickTo(modalEl, "y", { duration: 0.65, ease: "power3" }),
      xLabel: gsap.quickTo(labelEl, "x", { duration: 0.35, ease: "power3" }),
      yLabel: gsap.quickTo(labelEl, "y", { duration: 0.35, ease: "power3" }),
    };

    return () => {
      if (moveListenerRef.current) {
        window.removeEventListener("mousemove", moveListenerRef.current);
        moveListenerRef.current = null;
      }
      quickMoversRef.current = null;
    };
  }, []);

  const detachMouseMove = useCallback(() => {
    if (moveListenerRef.current) {
      window.removeEventListener("mousemove", moveListenerRef.current);
      moveListenerRef.current = null;
    }
  }, []);

  const handleListMouseEnter = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const modalEl = modalWrapRef.current;
      const labelEl = cursorWrapRef.current;
      const movers = quickMoversRef.current;
      if (!modalEl || !labelEl || !movers) return;

      // Snap initial position to cursor without fly-in from (0,0)
      gsap.set([modalEl, labelEl], { x: e.clientX, y: e.clientY });

      if (!moveListenerRef.current) {
        const onMouseMove = (ev: MouseEvent) => {
          movers.xModal(ev.clientX);
          movers.yModal(ev.clientY);
          movers.xLabel(ev.clientX);
          movers.yLabel(ev.clientY);
        };
        moveListenerRef.current = onMouseMove;
        window.addEventListener("mousemove", onMouseMove, { passive: true });
      }
    },
    []
  );

  const handleListMouseLeave = useCallback(() => {
    detachMouseMove();
    setModal((prev) => ({ ...prev, active: false }));
  }, [detachMouseMove]);

  const handleCategoryChange = (cat: string) => {
    detachMouseMove();
    setActiveCategory(cat);
    setModal({ active: false, index: 0 });
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="bg-pixel-grid-light relative border-b border-[#0B0B0B]/10 bg-[#F5F0E6] py-24 text-[#0B0B0B] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Header & Category Filter */}
        <div className="proj-reveal flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2
              style={{ fontFamily: "var(--font-hero)" }}
              className="text-4xl leading-[1.04] font-bold tracking-[-0.03em] text-[#0B0B0B] sm:text-5xl lg:text-6xl"
            >
              Selected Work<span className="text-[#455CE9]">.</span>
            </h2>
          </div>

          {categories.length > 2 && (
            <div className="flex flex-wrap gap-1.5 rounded-lg border border-[#0B0B0B]/12 bg-[#ECE5D5] p-1">
              {categories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`relative rounded-md px-3 py-1.5 font-mono text-xs transition-colors duration-200 ${
                      active
                        ? "bg-[#0B0B0B] text-[#F5F0E6]"
                        : "text-[#5A564E] hover:text-[#0B0B0B]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Dennis-Snellenberg-Style Editorial Project List */}
        <div
          className="mt-14 border-t border-[#0B0B0B]/15"
          onMouseEnter={handleListMouseEnter}
          onMouseLeave={handleListMouseLeave}
        >
          {filtered.map((project, idx) => (
            <div key={project.id} className="proj-reveal">
              <Link
                href={`/projects/${project.slug}`}
                onMouseEnter={() => setModal({ active: true, index: idx })}
                className="group flex flex-col justify-between gap-4 border-b border-[#0B0B0B]/15 py-9 transition-opacity duration-300 hover:opacity-55 sm:flex-row sm:items-center sm:py-12"
              >
                <div className="flex items-baseline gap-6 transition-transform duration-400 ease-out group-hover:translate-x-3">
                  <span className="font-mono text-xs text-[#5A564E]">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="text-3xl font-semibold tracking-tight text-[#0B0B0B] sm:text-5xl">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-1 max-w-2xl text-sm text-[#5A564E]">
                      {project.tagline}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-6 transition-transform duration-400 ease-out group-hover:-translate-x-3">
                  <span className="font-mono text-xs text-[#4A4740] sm:text-sm">
                    {project.category}
                    {project.metricsBadge ? ` · ${project.metricsBadge}` : ""}
                  </span>
                  <PixelArrowUpRight className="h-4 w-4 text-[#0B0B0B] opacity-50 transition-opacity group-hover:opacity-100" />
                </div>
              </Link>
            </div>
          ))}
        </div>

        {/* Large Circular Magnetic CTA Button */}
        <div className="mt-16 flex justify-center">
          <MagneticCircleButton href="#contact" variant="cta">
            Start a Project
          </MagneticCircleButton>
        </div>
      </div>

      {/* Floating Cursor-Following Image Preview Modal (outer translates via GSAP x/y, inner scales via CSS) */}
      <div
        ref={modalWrapRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 -mt-[140px] -ml-[200px] hidden h-[280px] w-[400px] md:block"
      >
        <div
          className={`h-full w-full overflow-hidden rounded-2xl border border-[#0B0B0B]/12 bg-[#FAF7F0] shadow-[0_24px_60px_-12px_rgba(11,11,11,0.28)] transition-transform duration-400 ease-[cubic-bezier(0.76,0,0.24,1)] ${
            modal.active ? "scale-100" : "scale-0"
          }`}
        >
          <div
            style={{
              transform: `translate3d(0, ${modal.index * -100}%, 0)`,
              transition: "transform 0.5s cubic-bezier(0.76, 0, 0.24, 1)",
            }}
            className="relative h-full w-full"
          >
            {filtered.map((project) => {
              const previewSrc = resolvePreviewSrc(project);

              return (
                <div
                  key={project.id}
                  className="relative flex h-full w-full items-center justify-center p-2.5"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#121212] ring-1 ring-[#0B0B0B]/8">
                    {previewSrc ? (
                      <Image
                        src={previewSrc}
                        alt=""
                        fill
                        sizes="400px"
                        className="object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#121212] font-mono text-2xl font-bold tracking-widest text-[#F5F0E6]/40 uppercase">
                        {project.title.slice(0, 2)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating Cursor "View" Circle (outer translates via GSAP x/y, inner scales via CSS) */}
      <div
        ref={cursorWrapRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 -mt-8 -ml-8 hidden h-16 w-16 md:block"
      >
        <div
          className={`flex h-full w-full items-center justify-center rounded-full bg-[#455CE9] font-mono text-[11px] font-semibold tracking-wider text-[#F5F0E6] uppercase shadow-lg transition-transform duration-350 ease-[cubic-bezier(0.76,0,0.24,1)] ${
            modal.active ? "scale-100" : "scale-0"
          }`}
        >
          View
        </div>
      </div>
    </section>
  );
}
