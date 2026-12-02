"use client";

import { useCallback, useEffect, useRef } from "react";
import { TechLogo } from "@/components/TechLogos";
import type { PortfolioPayload } from "@/lib/portfolio-data";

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
  const readoutRef = useRef<HTMLSpanElement>(null);
  const widthRef = useRef(760);

  const rotationRef = useRef(-Math.PI * 0.75);
  const targetRotationRef = useRef<number | null>(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragMovedRef = useRef(false);
  const lastPointerXRef = useRef(0);
  const introDoneRef = useRef(false);
  const introProgressRef = useRef(0);
  const activeIndexRef = useRef(-1);

  const ringItemsRef = useRef(ringItems);
  useEffect(() => {
    ringItemsRef.current = ringItems;
  }, [ringItems]);

  const applyTransforms = useCallback(() => {
    if (count === 0) return;

    const width = widthRef.current;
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

      const cosT = Math.cos(theta);
      const x = Math.sin(theta) * rx * intro;
      const y = cosT * ry * intro;
      // z in [-80, +80] with preserve-3d handles front/back ordering around the z=0 core badge without zIndex writes
      const z = cosT * 80;
      const depth = (cosT + 1) / 2; // 0 (back) -> 1 (front)

      if (depth > maxDepth) {
        maxDepth = depth;
        frontIdx = i;
      }

      const scale = (0.72 + 0.52 * depth) * (0.4 + 0.6 * intro);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
    }

    if (frontIdx !== activeIndexRef.current) {
      const prevIdx = activeIndexRef.current;
      if (prevIdx >= 0 && itemRefs.current[prevIdx]) {
        itemRefs.current[prevIdx]!.dataset.front = "false";
      }
      if (itemRefs.current[frontIdx]) {
        itemRefs.current[frontIdx]!.dataset.front = "true";
      }
      activeIndexRef.current = frontIdx;

      const activeSkill = ringItemsRef.current[frontIdx];
      if (readoutRef.current && activeSkill) {
        readoutRef.current.textContent = `${activeSkill.name} · ${activeSkill.category}`;
      }
    }
  }, [count]);

  // Cache container width via ResizeObserver (zero offsetWidth reads inside rAF)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || count === 0) return;

    widthRef.current = el.clientWidth || 760;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) {
        widthRef.current = w;
        applyTransforms();
      }
    });
    ro.observe(el);

    return () => ro.disconnect();
  }, [count, applyTransforms]);

  // Visibility-gated animation loop (IntersectionObserver + visibilitychange)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || count === 0) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      introProgressRef.current = 1;
      introDoneRef.current = true;
      rotationRef.current = 0;
      targetRotationRef.current = null;
      applyTransforms();
      return;
    }

    let rafId = 0;
    let isInView = false;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = 0;
      if (!isInView || document.hidden) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (introDoneRef.current && introProgressRef.current < 1) {
        introProgressRef.current = Math.min(
          1,
          introProgressRef.current + dt * 1.9
        );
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

    const startLoop = () => {
      if (!rafId && isInView && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        if (isInView) {
          introDoneRef.current = true;
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(el);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Position items once before first intersection so layout is never unstyled
    applyTransforms();

    return () => {
      stopLoop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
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

  const initialSkill = ringItems[0];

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
        className="relative mx-auto flex h-[340px] w-full max-w-[780px] cursor-grab touch-none items-center justify-center select-none [perspective:1200px] [transform-style:preserve-3d] active:cursor-grabbing sm:h-[420px]"
      >
        {/* Center Core Badge at translateZ(0) so front items (+Z) pass over and back items (-Z) pass behind */}
        <div
          style={{ transform: "translateZ(0px)" }}
          className="pointer-events-none relative flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#0B0B0B]/20 bg-[#0B0B0B] text-center text-[#F5F0E6] shadow-md sm:h-32 sm:w-32"
        >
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

      {/* Active Front Item Readout (updated directly via ref — zero React re-renders) */}
      <div className="mt-2 flex flex-col items-center text-center">
        <span className="inline-flex h-[34px] items-center gap-1.5 rounded-full border border-[#0B0B0B]/12 bg-[#F5F0E6] px-3.5 text-xs font-medium text-[#0B0B0B]">
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#455CE9]"
            aria-hidden="true"
          />
          <span ref={readoutRef}>
            {`${initialSkill.name} · ${initialSkill.category}`}
          </span>
        </span>
      </div>
    </div>
  );
}
