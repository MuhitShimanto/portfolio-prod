"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { motion } from "motion/react";
import {
  PixelArrowDown,
  PixelArrowRight,
  PixelArrowUpRight,
} from "@/components/PixelIcons";

export interface OsmoButtonProps {
  children: string;
  href?: string;
  target?: string;
  rel?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  variant?: "primary" | "outline" | "cream" | "success";
  size?: "sm" | "md" | "lg";
  icon?: "right" | "down" | "upRight" | "none";
  startIcon?: ReactNode;
  className?: string;
}

const SIZE_CONFIG = {
  sm: {
    height: 34,
    paddingClass: "px-3.5 text-xs font-medium",
    iconClass: "h-3 w-3",
    gapClass: "gap-1.5",
  },
  md: {
    height: 42,
    paddingClass: "px-5 text-xs font-semibold",
    iconClass: "h-3.5 w-3.5",
    gapClass: "gap-2",
  },
  lg: {
    height: 50,
    paddingClass: "px-6 text-sm font-semibold",
    iconClass: "h-4 w-4",
    gapClass: "gap-2",
  },
} as const;

/**
 * Reusable pill CTA inspired by the swap-circle ArrowButton pattern:
 * - On idle, a pixelated arrow sits inside a circular badge on the left.
 * - On hover, the left circle collapses while a contrasting right circle
 *   expands simultaneously, gliding the center label smoothly.
 * - Animates label transitions cleanly on `children` changes without exit-blocking.
 */
export function OsmoButton({
  children,
  href,
  target,
  rel,
  type = "button",
  disabled,
  onClick,
  variant = "primary",
  size = "lg",
  icon = "right",
  startIcon,
  className = "",
}: OsmoButtonProps) {
  const containerRef = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const didMountRef = useRef(false);

  const cfg = SIZE_CONFIG[size];
  const hasArrow = icon !== "none";
  const isFullWidth = className.includes("w-full");

  const pillSurfaceClass =
    variant === "outline"
      ? "border border-[#F5F0E6]/20 bg-[#121212]/90 text-[#F5F0E6] group-hover:border-[#F5F0E6]/40 group-hover:bg-[#1B1B1B]"
      : variant === "cream"
        ? "border border-[#0B0B0B]/12 bg-[#F5F0E6] text-[#0B0B0B] group-hover:border-[#455CE9]/45 group-hover:bg-[#FFFFFF]"
        : variant === "success"
          ? "bg-emerald-600 text-[#F5F0E6] shadow-sm"
          : "bg-[#455CE9] text-[#F5F0E6] shadow-sm group-hover:bg-[#354AD4]";

  const rightCircleClass =
    variant === "primary"
      ? "bg-[#F5F0E6] text-[#0B0B0B] shadow-sm"
      : "bg-[#455CE9] text-[#F5F0E6] shadow-sm";

  useEffect(() => {
    didMountRef.current = true;
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    if (!hasArrow) {
      tl.current = null;
      gsap.set(containerRef.current.querySelectorAll(".arrow-btn-left, .arrow-btn-right"), {
        width: 0,
        scale: 0,
        opacity: 0,
      });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(".arrow-btn-left", {
        width: cfg.height,
        scale: 1,
        opacity: 1,
        transformOrigin: "left center",
      });

      gsap.set(".arrow-btn-right", {
        width: 0,
        scale: 0,
        opacity: 0,
        transformOrigin: "right center",
      });

      tl.current = gsap
        .timeline({ paused: true })
        .to(
          ".arrow-btn-right",
          {
            width: cfg.height,
            scale: 1,
            opacity: 1,
            duration: 0.28,
            ease: "power2.inOut",
          },
          0
        )
        .to(
          ".arrow-btn-left",
          {
            width: 0,
            scale: 0,
            opacity: 0,
            duration: 0.28,
            ease: "power2.inOut",
          },
          0
        );
    }, containerRef);

    return () => {
      ctx.revert();
      tl.current = null;
    };
  }, [hasArrow, cfg.height]);

  const renderArrow = () => {
    if (icon === "none") return null;
    if (icon === "down") {
      return <PixelArrowDown className={`${cfg.iconClass} shrink-0`} />;
    }
    if (icon === "upRight") {
      return <PixelArrowUpRight className={`${cfg.iconClass} shrink-0`} />;
    }
    return <PixelArrowRight className={`${cfg.iconClass} shrink-0`} />;
  };

  const animatedLabel = (
    <span className="relative inline-flex items-center overflow-hidden">
      <motion.span
        key={children}
        initial={didMountRef.current ? { y: "65%", opacity: 0 } : false}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className={`inline-flex items-center justify-center whitespace-nowrap ${cfg.gapClass}`}
      >
        {startIcon}
        <span>{children}</span>
      </motion.span>
    </span>
  );

  const content = (
    <>
      <span
        aria-hidden="true"
        className={`arrow-btn-left flex shrink-0 items-center justify-center overflow-hidden rounded-full transition-colors duration-250 ${pillSurfaceClass}`}
        style={{
          width: hasArrow ? `${cfg.height}px` : 0,
          height: `${cfg.height}px`,
          opacity: hasArrow ? 1 : 0,
        }}
      >
        {renderArrow()}
      </span>

      <span
        className={`flex items-center justify-center rounded-full whitespace-nowrap transition-colors duration-250 ${
          isFullWidth ? "flex-1" : ""
        } ${cfg.paddingClass} ${pillSurfaceClass}`}
        style={{ height: `${cfg.height}px` }}
      >
        {animatedLabel}
      </span>

      <span
        aria-hidden="true"
        className={`arrow-btn-right flex shrink-0 items-center justify-center overflow-hidden rounded-full ${rightCircleClass}`}
        style={{ width: 0, height: `${cfg.height}px`, opacity: 0 }}
      >
        {renderArrow()}
      </span>
    </>
  );

  const wrapperClasses = `group relative inline-flex cursor-pointer items-center overflow-hidden select-none active:scale-[0.97] transition-transform duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${className}`;

  const handleMouseEnter = () => {
    if (!disabled && hasArrow) tl.current?.play();
  };

  const handleMouseLeave = () => {
    if (hasArrow) tl.current?.reverse();
  };

  if (href) {
    return (
      <a
        ref={containerRef}
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={wrapperClasses}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={containerRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={wrapperClasses}
    >
      {content}
    </button>
  );
}
