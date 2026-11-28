"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OsmoButton } from "@/components/OsmoButton";
import { TechLogo } from "@/components/TechLogos";
import type { PortfolioPayload } from "@/lib/portfolio-data";

gsap.registerPlugin(ScrollTrigger);

const TWO_PI = Math.PI * 2;

function normalizeAngleDiff(target: number, current: number) {
  let diff = (target - current) % TWO_PI;
  if (diff > Math.PI) diff -= TWO_PI;
  if (diff < -Math.PI) diff += TWO_PI;
  return diff;
}

export function OrbitTech({ skills }: { skills: PortfolioPayload["skills"] }) {
  const ringItems = skills.slice(0, 10);
  const count = ringItems.length;

  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rotationRef = useRef(-Math.PI * 0.75); // start rotated for intro sweep
  const targetRotationRef = useRef<number | null>(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragMovedRef = useRef(false);
  const lastPointerXRef = useRef(0);
  const introDoneRef = useRef(false);
  const introProgressRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  const applyTransforms = useCallback(() => {
    if (count === 0) return;

    const width = containerRef.current?.offsetWidth ?? 760;
    const rx = width < 480 ? 148 : width < 680 ? 240 : 320;
    const ry = width < 480 ? 64 : width < 680 ? 92 : 114;
    const intro = introProgressRef.current;

    let frontIdx = 0;
    let maxDepth = -1;

    for (let i = 0; i < count; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;

      const baseAngle = (i / count) * TWO_PI;
      const theta = rotationRef.current + baseAngle;

      const x = Math.sin(theta) * rx * intro;
      const y = Math.cos(theta) * ry * intro;
      const depth = (Math.cos(theta) + 1) / 2; // 0 (back) -> 1 (front)

      if (depth > maxDepth) {
        maxDepth = depth;
        frontIdx = i;
      }

      const scale = (0.72 + 0.52 * depth) * (0.4 + 0.6 * intro);
      const opacity = (0.34 + 0.66 * depth) * intro;
      const zIndex = Math.round(depth * 100);

      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = `${zIndex}`;
    }

    // Strictly highlight only the single front-most node
    for (let i = 0; i < count; i++) {
      const el = itemRefs.current[i];
      if (el) {
        el.dataset.front = i === frontIdx ? "true" : "false";
      }
    }

    if (frontIdx !== activeIndexRef.current) {
      activeIndexRef.current = frontIdx;
      setActiveIndex(frontIdx);
    }
  }, [count]);

  // Intro trigger on scroll into view
  useEffect(() => {
    const el = containerRef.current;
    if (!el || count === 0) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      introProgressRef.current = 1;
      introDoneRef.current = true;
      rotationRef.current = 0;
      targetRotationRef.current = null;
      applyTransforms();
      return;
    }

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 82%",
      once: true,
      onEnter: () => {
        introDoneRef.current = true;
      },
    });

    return () => st.kill();
  }, [count, applyTransforms]);

  // Main animation loop (intro + click-to-front + drag inertia + gentle carousel idle spin)
  useEffect(() => {
    if (count === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (introDoneRef.current && introProgressRef.current < 1) {
        introProgressRef.current = Math.min(1, introProgressRef.current + dt * 1.9);
      }

      if (!isDraggingRef.current) {
        if (targetRotationRef.current !== null) {
          const diff = normalizeAngleDiff(
            targetRotationRef.current,
            rotationRef.current
          );
          rotationRef.current += diff * Math.min(1, dt * 8.5);
          if (Math.abs(diff) < 0.002) {
            rotationRef.current = targetRotationRef.current;
            targetRotationRef.current = null;
          }
        } else if (Math.abs(velocityRef.current) > 0.0005) {
          rotationRef.current += velocityRef.current;
          velocityRef.current *= Math.pow(0.92, dt * 60);
        } else if (introDoneRef.current) {
          rotationRef.current += dt * 0.28;
        }
      }

      applyTransforms();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [count, applyTransforms]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    targetRotationRef.current = null;
    velocityRef.current = 0;
    dragStartXRef.current = e.clientX;
    lastPointerXRef.current = e.clientX;
    dragMovedRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPointerXRef.current;
    lastPointerXRef.current = e.clientX;

    if (Math.abs(e.clientX - dragStartXRef.current) > 5) {
      dragMovedRef.current = true;
    }

    const deltaAngle = dx * 0.0085;
    rotationRef.current += deltaAngle;
    velocityRef.current = deltaAngle * 0.85;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleClickToFront = (index: number) => {
    if (dragMovedRef.current) return;
    const baseAngle = (index / count) * TWO_PI;
    const desired = -baseAngle;
    const diff = normalizeAngleDiff(desired, rotationRef.current);
    targetRotationRef.current = rotationRef.current + diff;
    velocityRef.current = 0;
  };

  if (count === 0) return null;

  const activeSkill = ringItems[activeIndex] ?? ringItems[0];

  return (
    <div className="flex w-full flex-col items-center">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          isDraggingRef.current = false;
        }}
        className="relative mx-auto flex h-[340px] w-full max-w-[780px] cursor-grab touch-none items-center justify-center select-none active:cursor-grabbing sm:h-[420px]"
      >
        {/* Center Core Badge (sits at z-50 so front items pass over & back items pass behind) */}
        <div className="pointer-events-none relative z-50 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#0B0B0B]/20 bg-[#0B0B0B] text-center text-[#F5F0E6] shadow-md sm:h-32 sm:w-32">
          <span className="font-mono text-[10px] tracking-widest text-[#A3A098] uppercase sm:text-[11px]">
            Core
          </span>
          <span className="mt-0.5 font-mono text-xs font-semibold sm:text-sm">
            STACK
          </span>
        </div>

        {/* Carousel Orbit Nodes */}
        {ringItems.map((skill, idx) => (
          <button
            key={skill.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            title={skill.name}
            aria-label={`Select ${skill.name}`}
            onClick={() => handleClickToFront(idx)}
            className="group absolute top-1/2 left-1/2 flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border border-[#0B0B0B]/18 bg-[#FAF7F0] text-[#0B0B0B] shadow-sm transition-colors duration-200 hover:border-[#455CE9] data-[front=true]:border-[#455CE9] data-[front=true]:bg-[#FFFFFF] data-[front=true]:ring-4 data-[front=true]:ring-[#455CE9]/25 data-[front=true]:shadow-md sm:h-20 sm:w-20"
          >
            <TechLogo
              name={skill.name}
              imageUrl={skill.imageUrl}
              className="h-8 w-8 sm:h-10 sm:w-10"
            />
          </button>
        ))}
      </div>

      {/* Active Front Item Readout */}
      <div className="mt-2 flex flex-col items-center text-center">
        <OsmoButton
          variant="cream"
          size="sm"
          icon="none"
          startIcon={<span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#455CE9]" />}
        >
          {`${activeSkill.name} · ${activeSkill.category}`}
        </OsmoButton>
      </div>
    </div>
  );
}
