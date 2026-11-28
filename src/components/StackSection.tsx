"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OrbitTech } from "@/components/OrbitTech";
import { OsmoButton } from "@/components/OsmoButton";
import { PixelCorners } from "@/components/PixelIcons";
import { StackMarquee } from "@/components/StackMarquee";
import { TechLogo } from "@/components/TechLogos";
import type { PortfolioPayload } from "@/lib/portfolio-data";

gsap.registerPlugin(ScrollTrigger);

export function StackSection({ skills }: { skills: PortfolioPayload["skills"] }) {
  const sectionRef = useRef<HTMLElement>(null);

  const grouped = skills.reduce<Record<string, PortfolioPayload["skills"]>>((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  useEffect(() => {
    if (!sectionRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".stack-reveal", {
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="stack"
      className="bg-saas-grid-light border-b border-[#0B0B0B]/10 bg-[#F5F0E6] text-[#0B0B0B]"
    >
      {/* Kinetic Tech-Stack Marquee Ticker */}
      <StackMarquee skills={skills} />

      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-24">
        <p className="stack-reveal font-mono text-xs tracking-widest text-[#5A564E] uppercase">
          03 // Tech Stack
        </p>
        <h2 className="stack-reveal mt-2 text-3xl font-semibold tracking-tight text-[#0B0B0B] sm:text-4xl">
          Tools &amp; architecture
        </h2>

        {/* Centered Large 3D Tech Orbit */}
        <div className="stack-reveal mt-10 flex justify-center">
          <OrbitTech skills={skills} />
        </div>

        {/* Categorized Stack Cards */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(grouped).map(([category, items]) => (
              <div
                key={category}
                className="stack-reveal relative border border-[#0B0B0B]/12 bg-[#FAF7F0] p-5"
              >
                <PixelCorners tone="light" />
                <div className="flex items-center justify-between border-b border-[#0B0B0B]/10 pb-2.5">
                  <h3 className="font-mono text-xs font-semibold tracking-wider text-[#0B0B0B] uppercase">
                    {category}
                  </h3>
                  <span className="font-mono text-[11px] text-[#5A564E]">
                    {items.length}
                  </span>
                </div>

                <div className="mt-3.5 flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <OsmoButton
                      key={skill.id}
                      variant="cream"
                      size="sm"
                      icon="none"
                      startIcon={
                        <TechLogo
                          name={skill.name}
                          imageUrl={skill.imageUrl}
                          className="h-4 w-4 shrink-0 text-[#0B0B0B]"
                        />
                      }
                    >
                      {skill.name}
                    </OsmoButton>
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
