"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { OsmoButton } from "@/components/OsmoButton";
import { PixelArrowUpRight, PixelTerminal } from "@/components/PixelIcons";
import type { PortfolioPayload } from "@/lib/portfolio-data";

interface NavbarProps {
  profile: PortfolioPayload["profile"];
  navItems: PortfolioPayload["navItems"];
}

export function Navbar({ profile, navItems }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 140);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      {/* Top Inline Header (visible at top over the dark Hero) */}
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
          scrolled
            ? "pointer-events-none -translate-y-4 opacity-0"
            : "border-b border-[#F5F0E6]/8 bg-[#0B0B0B]/80 backdrop-blur-md"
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
            <span className="font-mono text-xs tracking-wider uppercase">{profile.name}</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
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
            {profile.showBookingCta && profile.bookingUrl && (
              <OsmoButton
                href={profile.bookingUrl}
                target="_blank"
                rel="noreferrer"
                size="md"
                icon="upRight"
                className="hidden md:inline-flex"
              >
                Book a Call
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

      {/* React-Bits-Inspired Staggered Menu Floating Pill (when scrolled down) */}
      <AnimatePresence>
        {(scrolled || menuOpen) && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed top-4 right-4 left-4 z-50 mx-auto flex max-w-7xl items-center justify-between pointer-events-none sm:right-8 sm:left-8"
          >
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="pointer-events-auto flex items-center gap-2 border border-[#0B0B0B]/15 bg-[#FAF7F0]/90 px-3 py-2 text-[#0B0B0B] shadow-sm backdrop-blur-md transition-colors hover:border-[#0B0B0B]/35"
            >
              <PixelTerminal className="h-3.5 w-3.5" />
              <span className="font-mono text-xs font-semibold tracking-wider uppercase">
                {profile.name}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className={`group pointer-events-auto relative flex h-13 w-13 flex-col items-center justify-center gap-1.5 rounded-full border shadow-md transition-all duration-300 hover:scale-105 ${
                menuOpen
                  ? "border-[#455CE9] bg-[#455CE9] text-[#F5F0E6]"
                  : "border-[#0B0B0B]/15 bg-[#0B0B0B] text-[#F5F0E6] hover:border-[#455CE9] hover:bg-[#455CE9]"
              }`}
            >
              <span
                className={`block h-[1.5px] w-5 origin-center bg-current transition-all duration-300 ease-out ${
                  menuOpen
                    ? "translate-y-[7.5px] rotate-45"
                    : "group-hover:w-3.5 group-hover:-translate-x-0.5"
                }`}
              />
              <span
                className={`block h-[1.5px] w-5 bg-current transition-all duration-300 ease-out ${
                  menuOpen
                    ? "opacity-0"
                    : "opacity-100 group-hover:translate-x-0.5"
                }`}
              />
              <span
                className={`block h-[1.5px] w-5 origin-center bg-current transition-all duration-300 ease-out ${
                  menuOpen
                    ? "-translate-y-[7.5px] -rotate-45"
                    : "group-hover:w-3.5 group-hover:-translate-x-0.5"
                }`}
              />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Staggered Multi-Layer Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-40">
            {/* Backdrop (no full-screen backdrop-blur to keep drawer 60fps) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-[#0B0B0B]/55"
            />

            {/* Staggered Underlay Layer 1 */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-0 right-0 bottom-0 w-full max-w-md bg-[#0B0B0B] will-change-transform"
            />

            {/* Staggered Underlay Layer 2 */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.34, delay: 0.03, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-0 right-0 bottom-0 w-full max-w-md bg-[#ECE5D5] will-change-transform"
            />

            {/* Main Staggered Menu Panel */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.36, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="bg-pixel-grid-light absolute top-0 right-0 bottom-0 flex w-full max-w-md flex-col justify-between border-l border-[#0B0B0B]/12 bg-[#FAF7F0] p-8 pt-24 text-[#0B0B0B] will-change-transform"
            >
              <nav className="flex flex-col gap-3">
                <span className="mb-2 font-mono text-[11px] tracking-widest text-[#5A564E] uppercase">
                  Navigation
                </span>
                {navItems.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{
                      duration: 0.26,
                      delay: 0.1 + idx * 0.035,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <a
                      href={item.href}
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
                      <PixelArrowUpRight className="h-4 w-4 opacity-40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </a>
                  </motion.div>
                ))}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4 border-t border-[#0B0B0B]/12 pt-6"
              >
                {profile.showBookingCta && profile.bookingUrl && (
                  <OsmoButton
                    href={profile.bookingUrl}
                    target="_blank"
                    rel="noreferrer"
                    size="md"
                    icon="upRight"
                    onClick={() => setMenuOpen(false)}
                    className="w-full"
                  >
                    Book a Call
                  </OsmoButton>
                )}

                <div className="flex items-center justify-between font-mono text-xs text-[#5A564E]">
                  <span>{profile.email}</span>
                  <div className="flex gap-3">
                    {profile.githubUrl && (
                      <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="hover:text-[#0B0B0B]">
                        GH
                      </a>
                    )}
                    {profile.linkedinUrl && (
                      <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-[#0B0B0B]">
                        IN
                      </a>
                    )}
                    {profile.twitterUrl && (
                      <a href={profile.twitterUrl} target="_blank" rel="noreferrer" className="hover:text-[#0B0B0B]">
                        X
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
