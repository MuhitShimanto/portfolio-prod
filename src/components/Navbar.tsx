"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { OsmoButton } from "@/components/OsmoButton";
import { PixelArrowUpRight, PixelTerminal } from "@/components/PixelIcons";
import type { PortfolioPayload } from "@/lib/portfolio-data";

interface NavbarProps {
  profile: PortfolioPayload["profile"];
  navItems: PortfolioPayload["navItems"];
}

export function Navbar({ profile, navItems }: NavbarProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // IntersectionObserver sentinel replaces raw window scroll listener
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setScrolled(!entry.isIntersecting);
      },
      { threshold: 0 }
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const showFloatingBar = scrolled || menuOpen;

  return (
    <>
      {/* Top 140px scroll sentinel (zero layout impact) */}
      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[140px] w-px"
      />

      {/* Top Inline Header (visible at top over the dark Hero) */}
      <header
        className={`fixed top-0 right-0 left-0 z-40 border-b border-[#F5F0E6]/8 bg-[#0B0B0B]/95 transition-[transform,opacity] duration-300 ${
          scrolled
            ? "pointer-events-none -translate-y-4 opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <Link
            href="/"
            className="group flex items-center gap-2.5 text-sm font-medium tracking-tight text-[#F5F0E6]"
          >
            <span className="flex h-7 w-7 items-center justify-center border border-[#F5F0E6]/15 bg-[#121212] text-[#F5F0E6] transition-colors group-hover:bg-[#F5F0E6] group-hover:text-[#0B0B0B]">
              <PixelTerminal className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-xs tracking-wider uppercase">
              {profile.name}
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) =>
              item.isExternal ? (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[#A3A098] transition-colors hover:bg-[#F5F0E6]/5 hover:text-[#F5F0E6]"
                >
                  {item.label}
                  <PixelArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              ) : (
                <a
                  key={item.id}
                  href={item.href}
                  className="rounded-md px-3 py-1.5 text-xs font-medium text-[#A3A098] transition-colors hover:bg-[#F5F0E6]/5 hover:text-[#F5F0E6]"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          <div className="flex items-center gap-3">
            {profile.showContact && (
              <OsmoButton
                href="#contact"
                size="md"
                icon="message"
                className="hidden md:inline-flex"
              >
                Start a Chat
              </OsmoButton>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex items-center gap-2 rounded-md border border-[#F5F0E6]/15 px-3 py-1.5 font-mono text-xs text-[#F5F0E6] md:hidden"
            >
              Menu +
            </button>
          </div>
        </div>
      </header>

      {/* Staggered Menu Floating Pill (when scrolled down) */}
      <div
        aria-hidden={!showFloatingBar}
        className={`pointer-events-none fixed top-4 right-4 left-4 z-50 mx-auto flex max-w-7xl items-center justify-between transition-[transform,opacity] duration-250 ease-out sm:right-8 sm:left-8 ${
          showFloatingBar
            ? "translate-y-0 opacity-100"
            : "-translate-y-4 opacity-0"
        }`}
      >
        <Link
          href="/"
          tabIndex={showFloatingBar ? 0 : -1}
          onClick={() => setMenuOpen(false)}
          className={`flex items-center gap-2 border-2 border-[#455CE9]/75 bg-[#FAF7F0] px-3 py-2 text-[#0B0B0B] shadow-sm transition-colors hover:border-[#455CE9] ${
            showFloatingBar ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <PixelTerminal className="h-3.5 w-3.5" />
          <span className="font-mono text-xs font-semibold tracking-wider uppercase">
            {profile.name}
          </span>
        </Link>

        <button
          type="button"
          tabIndex={showFloatingBar ? 0 : -1}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className={`group relative flex h-13 w-13 flex-col items-center justify-center gap-1.5 rounded-full border-2 shadow-md transition-[transform,background-color,border-color] duration-300 hover:scale-105 ${
            showFloatingBar ? "pointer-events-auto" : "pointer-events-none"
          } ${
            menuOpen
              ? "border-[#455CE9] bg-[#455CE9] text-[#F5F0E6]"
              : "border-[#455CE9] bg-[#0B0B0B] text-[#F5F0E6] hover:border-[#455CE9] hover:bg-[#455CE9]"
          }`}
        >
          <span
            className={`block h-[1.5px] w-5 origin-center bg-current transition-[transform,width] duration-300 ease-out ${
              menuOpen
                ? "translate-y-[7.5px] rotate-45"
                : "group-hover:w-3.5 group-hover:-translate-x-0.5"
            }`}
          />
          <span
            className={`block h-[1.5px] w-5 bg-current transition-[transform,opacity] duration-300 ease-out ${
              menuOpen
                ? "opacity-0"
                : "opacity-100 group-hover:translate-x-0.5"
            }`}
          />
          <span
            className={`block h-[1.5px] w-5 origin-center bg-current transition-[transform,width] duration-300 ease-out ${
              menuOpen
                ? "-translate-y-[7.5px] -rotate-45"
                : "group-hover:w-3.5 group-hover:-translate-x-0.5"
            }`}
          />
        </button>
      </div>

      {/* Staggered Multi-Layer Drawer (pure CSS transitions) */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-40 transition-opacity duration-250 ${
          menuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMenuOpen(false)}
          className="absolute inset-0 bg-[#0B0B0B]/55"
        />

        {/* Staggered Underlay Layer 1 */}
        <div
          className={`absolute top-0 right-0 bottom-0 w-full max-w-md bg-[#0B0B0B] transition-transform duration-320 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        />

        {/* Staggered Underlay Layer 2 */}
        <div
          className={`absolute top-0 right-0 bottom-0 w-full max-w-md bg-[#ECE5D5] transition-transform delay-30 duration-340 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        />

        {/* Main Staggered Menu Panel */}
        <aside
          className={`bg-pixel-grid-light absolute top-0 right-0 bottom-0 flex w-full max-w-md flex-col justify-between border-l border-[#0B0B0B]/12 bg-[#FAF7F0] p-8 pt-24 text-[#0B0B0B] transition-transform delay-60 duration-360 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <nav aria-label="Mobile" className="flex flex-col gap-3">
            <span className="mb-2 font-mono text-[11px] tracking-widest text-[#5A564E] uppercase">
              Navigation
            </span>
            {navItems.map((item, idx) => (
              <div
                key={item.id}
                style={{
                  transitionDelay: menuOpen ? `${90 + idx * 35}ms` : "0ms",
                }}
                className={`transition-[transform,opacity] duration-260 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  menuOpen
                    ? "translate-y-0 opacity-100"
                    : "translate-y-3 opacity-0"
                }`}
              >
                <a
                  href={item.href}
                  tabIndex={menuOpen ? 0 : -1}
                  target={item.isExternal ? "_blank" : undefined}
                  rel={item.isExternal ? "noreferrer" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className="group flex items-baseline justify-between border-b border-[#0B0B0B]/10 py-2.5 text-3xl font-semibold tracking-tight text-[#0B0B0B] transition-colors hover:text-[#5A564E]"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-[#5A564E]">
                      0{idx + 1}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <PixelArrowUpRight className="h-4 w-4 opacity-40 transition-[transform,opacity] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </a>
              </div>
            ))}
          </nav>

          <div
            className={`space-y-4 border-t border-[#0B0B0B]/12 pt-6 transition-[transform,opacity] delay-150 duration-240 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              menuOpen ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
            }`}
          >
            {profile.showContact && (
              <OsmoButton
                href="#contact"
                size="md"
                icon="message"
                onClick={() => setMenuOpen(false)}
                className="w-full"
              >
                Start a Chat
              </OsmoButton>
            )}

            <div className="flex items-center justify-between font-mono text-xs text-[#5A564E]">
              <span>{profile.email}</span>
              <div className="flex gap-3">
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    tabIndex={menuOpen ? 0 : -1}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#0B0B0B]"
                  >
                    GH
                  </a>
                )}
                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    tabIndex={menuOpen ? 0 : -1}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#0B0B0B]"
                  >
                    IN
                  </a>
                )}
                {profile.twitterUrl && (
                  <a
                    href={profile.twitterUrl}
                    tabIndex={menuOpen ? 0 : -1}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#0B0B0B]"
                  >
                    X
                  </a>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
