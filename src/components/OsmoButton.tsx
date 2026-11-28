"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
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
  variant?: "primary" | "outline" | "cream";
  size?: "sm" | "md" | "lg";
  icon?: "right" | "down" | "upRight" | "none";
  startIcon?: ReactNode;
  className?: string;
}

/**
 * Osmo-inspired reusable pill CTA: full left/right pill radius, generous
 * breathing room, tactile scale-down press on hover, and overflow-clipped
 * dual-layer text + icon slide-up animation (both on hover and on title change).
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
  const variantClasses =
    variant === "outline"
      ? "border border-[#F5F0E6]/20 bg-[#121212]/80 text-[#F5F0E6] hover:border-[#F5F0E6]/45 hover:bg-[#1B1B1B]"
      : variant === "cream"
        ? "border border-[#0B0B0B]/12 bg-[#F5F0E6] text-[#0B0B0B] hover:border-[#455CE9]/45 hover:bg-[#FFFFFF]"
        : "bg-[#455CE9] text-[#F5F0E6] shadow-sm hover:bg-[#354AD4]";

  const sizeClasses =
    size === "sm"
      ? "px-3.5 py-1.5 text-xs font-medium gap-1.5"
      : size === "md"
        ? "px-6 py-2.5 text-xs font-semibold gap-2"
        : "px-8 py-4 text-sm font-semibold gap-2.5";

  const sharedClasses = `group relative inline-flex cursor-pointer items-center justify-center rounded-full transition-[transform,background-color,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[0.96] active:scale-[0.94] disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses} ${sizeClasses} ${className}`;

  const renderIcon = () => {
    if (icon === "none") return null;
    if (icon === "down") return <PixelArrowDown className="h-3.5 w-3.5 shrink-0" />;
    if (icon === "upRight") return <PixelArrowUpRight className="h-3.5 w-3.5 shrink-0" />;
    return <PixelArrowRight className="h-3.5 w-3.5 shrink-0" />;
  };

  const innerContent = (
    <span className="relative inline-flex h-[1.35em] flex-col overflow-hidden leading-[1.35em]">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={children}
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.34, ease: [0.76, 0, 0.24, 1] }}
          className="inline-flex flex-col"
        >
          <span className="inline-flex h-[1.35em] items-center justify-center gap-1.5 whitespace-nowrap transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full">
            {startIcon}
            <span>{children}</span>
            {renderIcon()}
          </span>
          <span
            aria-hidden="true"
            className="inline-flex h-[1.35em] items-center justify-center gap-1.5 whitespace-nowrap transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full"
          >
            {startIcon}
            <span>{children}</span>
            {renderIcon()}
          </span>
        </motion.span>
      </AnimatePresence>
    </span>
  );

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        className={sharedClasses}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={sharedClasses}
    >
      {innerContent}
    </button>
  );
}
