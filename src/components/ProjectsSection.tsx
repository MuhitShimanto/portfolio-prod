"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { MagneticCircleButton } from "@/components/MagneticCircleButton";
import { PixelArrowUpRight } from "@/components/PixelIcons";
import type { PortfolioPayload } from "@/lib/portfolio-data";

gsap.registerPlugin(ScrollTrigger);

const DEMO_IMAGES = [
  "https://images.unsplash.com/photo-1771923082503-0a3381c46cef?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1781914476939-91a41b914899?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1601751839329-dd71d6428a5d?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
];

export function ProjectsSection({ projects }: { projects: PortfolioPayload["projects"] }) {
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
  const modalContainerRef = useRef<HTMLDivElement>(null);
  const cursorLabelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".proj-reveal");
      items.forEach((el, i) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.6,
          delay: i * 0.06,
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

  useEffect(() => {
    const modalEl = modalContainerRef.current;
    const labelEl = cursorLabelRef.current;
    if (!modalEl || !labelEl) return;

    const xMoveModal = gsap.quickTo(modalEl, "left", { duration: 0.65, ease: "power3" });
    const yMoveModal = gsap.quickTo(modalEl, "top", { duration: 0.65, ease: "power3" });
    const xMoveLabel = gsap.quickTo(labelEl, "left", { duration: 0.35, ease: "power3" });
    const yMoveLabel = gsap.quickTo(labelEl, "top", { duration: 0.35, ease: "power3" });

    const onMouseMove = (e: MouseEvent) => {
      xMoveModal(e.clientX);
      yMoveModal(e.clientY);
      xMoveLabel(e.clientX);
      yMoveLabel(e.clientY);
    };

    window.addEventListener("mousemove", onMouseMove);
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, []);

  const handleCategoryChange = (cat: string) => {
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
            <p className="font-mono text-xs tracking-widest text-[#5A564E] uppercase">
              01 // Selected Work
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0B0B0B] sm:text-4xl">
              Production systems &amp; case studies
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-lg border border-[#0B0B0B]/12 bg-[#ECE5D5] p-1">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`relative rounded-md px-3 py-1.5 font-mono text-xs transition-colors ${
                    active ? "text-[#F5F0E6]" : "text-[#5A564E] hover:text-[#0B0B0B]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="project-filter-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-md bg-[#0B0B0B]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dennis-Snellenberg-Style Editorial Project List */}
        <div
          className="mt-14 border-t border-[#0B0B0B]/15"
          onMouseLeave={() => setModal((prev) => ({ ...prev, active: false }))}
        >
          {filtered.map((project, idx) => (
            <div key={project.id} className="proj-reveal">
              <Link
                href={`/projects/${project.slug}`}
                onMouseEnter={() => setModal({ active: true, index: idx })}
                className="group flex flex-col justify-between gap-4 border-b border-[#0B0B0B]/15 py-9 transition-opacity duration-300 hover:opacity-55 sm:flex-row sm:items-center sm:py-12"
              >
                <div className="flex items-baseline gap-6 transition-transform duration-400 ease-out group-hover:translate-x-3">
                  <span className="font-mono text-xs text-[#5A564E]">0{idx + 1}</span>
                  <h3 className="text-3xl font-semibold tracking-tight text-[#0B0B0B] sm:text-5xl">
                    {project.title}
                  </h3>
                </div>

                <div className="flex items-center gap-6 transition-transform duration-400 ease-out group-hover:-translate-x-3">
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

      {/* Floating Cursor-Following Image Preview Modal (Desktop) */}
      <motion.div
        ref={modalContainerRef}
        initial={{ scale: 0, x: "-50%", y: "-50%" }}
        animate={
          modal.active
            ? { scale: 1, x: "-50%", y: "-50%" }
            : { scale: 0, x: "-50%", y: "-50%" }
        }
        transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
        className="pointer-events-none fixed top-0 left-0 z-30 hidden h-[280px] w-[380px] overflow-hidden border border-[#F5F0E6]/20 bg-[#0B0B0B] shadow-2xl md:block"
      >
        <div
          style={{
            top: `${modal.index * -100}%`,
            transition: "top 0.5s cubic-bezier(0.76, 0, 0.24, 1)",
          }}
          className="relative h-full w-full"
        >
          {filtered.map((project, idx) => {
            const previewSrc =
              project.imageUrl && project.imageUrl.startsWith("http")
                ? project.imageUrl
                : DEMO_IMAGES[idx % DEMO_IMAGES.length];

            return (
              <div
                key={project.id}
                className="relative flex h-full w-full items-center justify-center bg-[#0B0B0B] p-6"
              >
                <div className="relative h-full w-full overflow-hidden">
                  <Image
                    src={previewSrc}
                    alt={project.title}
                    fill
                    sizes="380px"
                    className="object-cover"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Floating Cursor "View" Circle */}
      <motion.div
        ref={cursorLabelRef}
        initial={{ scale: 0, x: "-50%", y: "-50%" }}
        animate={
          modal.active
            ? { scale: 1, x: "-50%", y: "-50%" }
            : { scale: 0, x: "-50%", y: "-50%" }
        }
        transition={{ duration: 0.35, ease: [0.76, 0, 0.24, 1] }}
        className="pointer-events-none fixed top-0 left-0 z-30 hidden h-16 w-16 items-center justify-center rounded-full bg-[#455CE9] font-mono text-[11px] font-semibold tracking-wider text-[#F5F0E6] uppercase shadow-lg md:flex"
      >
        View
      </motion.div>
    </section>
  );
}
