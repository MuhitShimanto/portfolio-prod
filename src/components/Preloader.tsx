"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useIntro } from "@/components/IntroContext";

const GREETINGS = [
  { text: "Hello", lang: "EN" },
  { text: "স্বাগতম", lang: "BN" },
  { text: "Hola", lang: "ES" },
  { text: "Bonjour", lang: "FR" },
  { text: "こんにちは", lang: "JP" },
  { text: "Hallo", lang: "DE" },
  { text: "Ciao", lang: "IT" },
  { text: "안녕하세요", lang: "KR" },
  { text: "Welcome", lang: "SYS" },
];

export function Preloader({ enabled }: { enabled: boolean }) {
  const { setIntroReady } = useIntro();
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setIntroReady(true);
      return;
    }

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setIntroReady(true);
      return;
    }

    const alreadySeen = sessionStorage.getItem("portfolio_intro_seen");
    if (alreadySeen) {
      setIntroReady(true);
      return;
    }

    setVisible(true);
  }, [enabled, setIntroReady]);

  useEffect(() => {
    if (!visible) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        sessionStorage.setItem("portfolio_intro_seen", "1");
        setVisible(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;

    if (index < GREETINGS.length - 1) {
      const delay = index === 0 ? 320 : 150;
      const timer = setTimeout(() => {
        setIndex((prev) => prev + 1);
      }, delay);
      return () => clearTimeout(timer);
    }

    const exitTimer = setTimeout(() => {
      sessionStorage.setItem("portfolio_intro_seen", "1");
      setVisible(false);
    }, 380);

    return () => clearTimeout(exitTimer);
  }, [visible, index]);

  return (
    <AnimatePresence
      onExitComplete={() => {
        setIntroReady(true);
      }}
    >
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0B0B] text-[#F5F0E6] will-change-transform"
          aria-live="polite"
        >
          <div className="bg-pixel-grid pointer-events-none absolute inset-0 opacity-40" />

          <div className="relative flex flex-col items-center gap-4 px-6">
            <div className="flex items-center gap-2.5 font-mono text-xs tracking-widest text-[#A3A098] uppercase">
              <span className="inline-block h-2 w-2 bg-[#F5F0E6]" />
              <span>{GREETINGS[index].lang}</span>
            </div>

            <h2
              style={{ fontFamily: "var(--font-hero)" }}
              className="text-4xl font-semibold tracking-tight text-[#F5F0E6] sm:text-6xl"
            >
              {GREETINGS[index].text}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              sessionStorage.setItem("portfolio_intro_seen", "1");
              setVisible(false);
            }}
            className="absolute right-6 bottom-6 font-mono text-[11px] tracking-wider text-[#6E6B64] uppercase transition-colors hover:text-[#F5F0E6]"
          >
            Skip intro [esc]
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
