"use client";

import { useRef, useState } from "react";

interface MagneticCircleButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  variant?: "dark" | "light" | "cta";
  className?: string;
}

export function MagneticCircleButton({
  children,
  onClick,
  href,
  target,
  rel,
  type = "button",
  disabled,
  variant = "dark",
  className = "",
}: MagneticCircleButtonProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const outer = outerRef.current;
    const text = textRef.current;
    if (!outer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = outer.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    outer.style.transform = `translate3d(${x * 0.32}px, ${y * 0.32}px, 0)`;
    if (text) {
      text.style.transform = `translate3d(${x * 0.18}px, ${y * 0.18}px, 0)`;
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (outerRef.current) {
      outerRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
    if (textRef.current) {
      textRef.current.style.transform = "translate3d(0px, 0px, 0)";
    }
  };

  const baseBg =
    variant === "cta"
      ? "bg-[#455CE9] text-[#F5F0E6] border-[#455CE9]"
      : variant === "dark"
        ? "bg-[#0B0B0B] text-[#F5F0E6] border-[#0B0B0B]"
        : "bg-[#F5F0E6] text-[#0B0B0B] border-[#F5F0E6]";

  const fillBg =
    variant === "cta"
      ? "bg-[#0B0B0B]"
      : variant === "dark"
        ? "bg-[#455CE9]"
        : "bg-[#455CE9]";

  const hoverText =
    variant === "cta"
      ? "group-hover:text-[#F5F0E6]"
      : "group-hover:text-[#F5F0E6]";

  const innerContent = (
    <div
      ref={outerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group relative flex h-36 w-36 cursor-pointer items-center justify-center overflow-hidden rounded-full border transition-transform duration-300 ease-out will-change-transform sm:h-44 sm:w-44 ${baseBg} ${className}`}
    >
      {/* Liquid circular fill wipe from bottom */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${fillBg} ${
          hovered ? "translate-y-0 scale-110" : "translate-y-full scale-90"
        }`}
      />
      <span
        ref={textRef}
        className={`relative z-10 flex items-center gap-2 font-mono text-xs font-semibold tracking-wider uppercase transition-all duration-300 ease-out will-change-transform ${hoverText}`}
      >
        {children}
      </span>
    </div>
  );

  if (href) {
    return (
      <a href={href} target={target} rel={rel} className="inline-block">
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="inline-block disabled:opacity-50"
    >
      {innerContent}
    </button>
  );
}
