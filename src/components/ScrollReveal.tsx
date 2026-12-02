"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealProps {
  children: ReactNode;
  selector?: string;
  stagger?: number;
  y?: number;
  className?: string;
}

/**
 * Tiny client island that animates matching server-rendered children on scroll
 * without forcing static section markup into the client JS bundle.
 */
export function ScrollReveal({
  children,
  selector = ".reveal-item",
  stagger = 0.06,
  y = 22,
  className,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(selector);
      items.forEach((item, i) => {
        gsap.from(item, {
          y,
          opacity: 0,
          duration: 0.58,
          delay: Math.min(i * stagger, 0.24),
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: item,
            start: "top 90%",
            once: true,
          },
        });
      });
    }, ref);

    return () => ctx.revert();
  }, [selector, stagger, y]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
