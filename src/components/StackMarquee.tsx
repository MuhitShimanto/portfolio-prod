"use client";

import { useEffect, useRef } from "react";
import { TechLogo } from "@/components/TechLogos";
import type { PortfolioPayload } from "@/lib/portfolio-data";

export function StackMarquee({ skills }: { skills: PortfolioPayload["skills"] }) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    let inView = false;
    const sync = () => {
      el.classList.toggle("marquee-paused", !inView || document.hidden);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { threshold: 0 }
    );
    io.observe(el);

    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  if (skills.length === 0) return null;
  const items = [...skills, ...skills];

  return (
    <div
      ref={wrapperRef}
      className="marquee-paused relative overflow-hidden border-y border-[#0B0B0B]/12 bg-[#ECE5D5] py-4 select-none"
    >
      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
        {items.map((skill, idx) => (
          <div key={`${skill.id}-${idx}`} className="flex items-center gap-8">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-[#0B0B0B] uppercase">
              <TechLogo
                name={skill.name}
                imageUrl={skill.imageUrl}
                className="h-4 w-4 text-[#0B0B0B]"
              />
              {skill.name}
            </span>
            <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-[#0B0B0B]/40" />
          </div>
        ))}
      </div>
    </div>
  );
}
