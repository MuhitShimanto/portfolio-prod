"use client";

import React, {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import gsap from "gsap";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  customClass?: string;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ customClass, className, ...rest }, ref) => (
    <div
      ref={ref}
      data-card-swap-item="true"
      {...rest}
      className={`absolute top-1/2 left-1/2 touch-none select-none rounded-2xl border border-[#0B0B0B]/15 bg-[#FAF7F0] [transform-style:preserve-3d] [will-change:transform] [backface-visibility:hidden] ${customClass ?? ""} ${className ?? ""}`.trim()}
    />
  )
);
Card.displayName = "Card";

export interface CardSwapProps {
  width?: number | string;
  height?: number | string;
  cardDistance?: number;
  verticalDistance?: number;
  delay?: number;
  draggable?: boolean;
  dragThreshold?: number;
  onCardClick?: (idx: number) => void;
  skewAmount?: number;
  easing?: "elastic" | "smooth";
  className?: string;
  children: ReactNode;
}

interface Slot {
  x: number;
  y: number;
  z: number;
  zIndex: number;
}

const makeSlot = (
  i: number,
  distX: number,
  distY: number,
  total: number
): Slot => ({
  x: i * distX,
  y: -i * distY,
  z: -i * distX * 1.5,
  zIndex: total - i,
});

const placeNow = (el: HTMLElement, slot: Slot, skew: number) => {
  gsap.set(el, {
    x: slot.x,
    y: slot.y,
    z: slot.z,
    xPercent: -50,
    yPercent: -50,
    rotation: 0,
    skewY: skew,
    transformOrigin: "center center",
    zIndex: slot.zIndex,
    force3D: true,
  });
};

export function CardSwap({
  width = 360,
  height = 325,
  cardDistance = 38,
  verticalDistance = 40,
  delay = 4200,
  draggable = true,
  dragThreshold = 90,
  onCardClick,
  skewAmount = 5,
  easing = "elastic",
  className = "",
  children,
}: CardSwapProps) {
  const config = useMemo(
    () =>
      easing === "elastic"
        ? {
            ease: "elastic.out(0.6,0.9)",
            durDrop: 1.8,
            durMove: 1.8,
            durReturn: 1.8,
            promoteOverlap: 0.9,
            returnDelay: 0.05,
          }
        : {
            ease: "power1.inOut",
            durDrop: 0.8,
            durMove: 0.9,
            durReturn: 0.9,
            promoteOverlap: 0.45,
            returnDelay: 0.2,
          },
    [easing]
  );

  const childArr = useMemo(
    () => Children.toArray(children) as ReactElement<CardProps>[],
    [children]
  );

  const orderRef = useRef<number[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const cardEls = Array.from(
      node.querySelectorAll<HTMLDivElement>("[data-card-swap-item='true']")
    );
    const total = cardEls.length;
    orderRef.current = Array.from({ length: total }, (_, i) => i);

    cardEls.forEach((el, i) => {
      placeNow(el, makeSlot(i, cardDistance, verticalDistance, total), skewAmount);
    });

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let activeDragCleanup: (() => void) | null = null;

    const swap = (throwOffset?: { dx: number; dy: number }) => {
      if (orderRef.current.length < 2) return;
      if (tlRef.current?.isActive()) return;

      const [front, ...rest] = orderRef.current;
      const elFront = cardEls[front];
      if (!elFront) return;

      if (prefersReducedMotion) {
        const nextOrder = [...rest, front];
        orderRef.current = nextOrder;
        nextOrder.forEach((idx, pos) => {
          const el = cardEls[idx];
          if (el) {
            placeNow(
              el,
              makeSlot(pos, cardDistance, verticalDistance, total),
              skewAmount
            );
          }
        });
        return;
      }

      const tl = gsap.timeline();
      tlRef.current = tl;

      if (throwOffset) {
        const frontSlot = makeSlot(0, cardDistance, verticalDistance, total);
        tl.to(elFront, {
          x: frontSlot.x + throwOffset.dx * 1.4,
          y: frontSlot.y + throwOffset.dy * 1.3 + 90,
          rotation: gsap.utils.clamp(-18, 18, throwOffset.dx * 0.06),
          duration: 0.42,
          ease: "power2.out",
        });
        tl.addLabel("promote", "-=0.24");
      } else {
        tl.to(elFront, {
          y: "+=440",
          duration: config.durDrop,
          ease: config.ease,
        });
        tl.addLabel("promote", `-=${config.durDrop * config.promoteOverlap}`);
      }

      rest.forEach((idx, i) => {
        const el = cardEls[idx];
        if (!el) return;
        const slot = makeSlot(i, cardDistance, verticalDistance, total);
        tl.set(el, { zIndex: slot.zIndex }, "promote");
        tl.to(
          el,
          {
            x: slot.x,
            y: slot.y,
            z: slot.z,
            rotation: 0,
            duration: config.durMove,
            ease: config.ease,
          },
          `promote+=${i * 0.15}`
        );
      });

      const backSlot = makeSlot(total - 1, cardDistance, verticalDistance, total);
      tl.addLabel("return", `promote+=${config.durMove * config.returnDelay}`);
      tl.call(
        () => {
          gsap.set(elFront, { zIndex: backSlot.zIndex });
        },
        undefined,
        "return"
      );
      tl.to(
        elFront,
        {
          x: backSlot.x,
          y: backSlot.y,
          z: backSlot.z,
          rotation: 0,
          skewY: skewAmount,
          duration: config.durReturn,
          ease: config.ease,
        },
        "return"
      );

      tl.call(() => {
        orderRef.current = [...rest, front];
      });
    };

    let isInView = false;
    let isDragging = false;

    const startAutoSwap = () => {
      if (
        !prefersReducedMotion &&
        total > 1 &&
        !intervalRef.current &&
        isInView &&
        !document.hidden &&
        !isDragging
      ) {
        intervalRef.current = setInterval(() => swap(), delay);
      }
    };

    const stopAutoSwap = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        if (isInView && !document.hidden && !isDragging) {
          startAutoSwap();
        } else {
          stopAutoSwap();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(node);

    const onVisibility = () => {
      if (document.hidden) {
        stopAutoSwap();
      } else if (isInView && !isDragging) {
        startAutoSwap();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;

      const target = (e.target as HTMLElement | null)?.closest<HTMLDivElement>(
        "[data-card-swap-item='true']"
      );
      if (!target) return;

      const idx = cardEls.indexOf(target);
      if (idx === -1) return;
      if (tlRef.current?.isActive()) return;

      if (!draggable || idx !== orderRef.current[0]) {
        onCardClick?.(idx);
        swap();
        return;
      }

      isDragging = true;
      stopAutoSwap();
      gsap.killTweensOf(target);

      try {
        target.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }

      const startX = e.clientX;
      const startY = e.clientY;
      let dx = 0;
      let dy = 0;
      const frontSlot = makeSlot(0, cardDistance, verticalDistance, total);
      target.style.cursor = "grabbing";

      const handlePointerMove = (ev: PointerEvent) => {
        dx = ev.clientX - startX;
        dy = ev.clientY - startY;
        gsap.set(target, {
          x: frontSlot.x + dx,
          y: frontSlot.y + dy,
          rotation: gsap.utils.clamp(-14, 14, dx * 0.045),
          skewY: skewAmount,
        });
      };

      const cleanupDrag = () => {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
        window.removeEventListener("pointercancel", handlePointerUp);
        target.style.cursor = "";
        try {
          if (target.hasPointerCapture(e.pointerId)) {
            target.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore if already released
        }
        activeDragCleanup = null;
      };

      const handlePointerUp = () => {
        cleanupDrag();

        const dist = Math.hypot(dx, dy);
        if (dist < 6) {
          onCardClick?.(idx);
          swap();
        } else if (dist >= dragThreshold) {
          onCardClick?.(idx);
          swap({ dx, dy });
        } else {
          gsap.to(target, {
            x: frontSlot.x,
            y: frontSlot.y,
            rotation: 0,
            skewY: skewAmount,
            duration: 0.65,
            ease: "elastic.out(1, 0.55)",
          });
        }

        isDragging = false;
        startAutoSwap();
      };

      activeDragCleanup = cleanupDrag;
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
      window.addEventListener("pointercancel", handlePointerUp);
    };

    node.addEventListener("pointerdown", handlePointerDown);

    return () => {
      activeDragCleanup?.();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      node.removeEventListener("pointerdown", handlePointerDown);
      stopAutoSwap();
      tlRef.current?.kill();
      tlRef.current = null;
    };
  }, [
    childArr.length,
    cardDistance,
    verticalDistance,
    delay,
    draggable,
    dragThreshold,
    onCardClick,
    skewAmount,
    config,
  ]);

  const rendered = childArr.map((child, i) =>
    isValidElement<CardProps>(child)
      ? cloneElement(child, {
          key: i,
          style: { width, height, ...(child.props.style ?? {}) },
        })
      : child
  );

  return (
    <div
      ref={containerRef}
      style={{ width, height }}
      className={`relative origin-center [perspective:900px] overflow-visible ${className}`.trim()}
    >
      {rendered}
    </div>
  );
}
