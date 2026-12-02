"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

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
] as const;

const EXIT_DURATION_MS = 720;

const emptySubscribe = () => () => {};
const getSkipServerSnapshot = () => false;

// Cache mount-time skip decision so writing sessionStorage inside dismiss()
// doesn't flip skippedOnMount to true and unmount the curtain mid-lift.
let cachedInitialSkip: boolean | null = null;
const getSkipClientSnapshot = () => {
  if (cachedInitialSkip === null) {
    let seen = false;
    try {
      seen = Boolean(sessionStorage.getItem("portfolio_intro_seen"));
    } catch {
      seen = false;
    }
    cachedInitialSkip =
      document.documentElement.dataset.skipIntro === "1" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      seen;
  }
  return cachedInitialSkip;
};

export function Preloader({ enabled }: { enabled: boolean }) {
  const skippedOnMount = useSyncExternalStore(
    emptySubscribe,
    getSkipClientSnapshot,
    getSkipServerSnapshot
  );

  const [index, setIndex] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  const isFinished = !enabled || skippedOnMount || done;

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem("portfolio_intro_seen", "1");
    } catch {
      // Ignore storage errors in restricted browsers
    }
    setExiting(true);
  }, []);

  // Escape key to skip
  useEffect(() => {
    if (isFinished || exiting) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isFinished, exiting, dismiss]);

  // Original editorial greeting cadence + 720ms curtain lift
  useEffect(() => {
    if (isFinished || exiting) return;

    if (index < GREETINGS.length - 1) {
      const delay = index === 0 ? 320 : 150;
      const timer = setTimeout(() => {
        setIndex((prev) => prev + 1);
      }, delay);
      return () => clearTimeout(timer);
    }

    const exitTimer = setTimeout(dismiss, 380);
    return () => clearTimeout(exitTimer);
  }, [isFinished, exiting, index, dismiss]);

  // Unmount cleanly after CSS curtain lift completes
  useEffect(() => {
    if (!exiting) return;
    const cleanupTimer = setTimeout(() => {
      document.documentElement.dataset.skipIntro = "1";
      setDone(true);
    }, EXIT_DURATION_MS + 50);
    return () => clearTimeout(cleanupTimer);
  }, [exiting]);

  if (isFinished) return null;

  return (
    <div
      role="presentation"
      aria-hidden={exiting}
      style={{
        transform: exiting ? "translate3d(0, -100%, 0)" : "translate3d(0, 0, 0)",
        transition: `transform ${EXIT_DURATION_MS}ms cubic-bezier(0.76, 0, 0.24, 1)`,
      }}
      className={`intro-curtain fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0B0B] text-[#F5F0E6] ${
        exiting ? "pointer-events-none" : ""
      }`}
    >
      <div className="bg-pixel-grid pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative flex flex-col items-center gap-4 px-6">
        <div className="flex items-center gap-2.5 font-mono text-xs tracking-widest text-[#A3A098] uppercase">
          <span className="inline-block h-2 w-2 bg-[#F5F0E6]" />
          <span>{GREETINGS[index].lang}</span>
        </div>

        <p
          style={{ fontFamily: "var(--font-hero)" }}
          className="text-4xl font-semibold tracking-tight text-[#F5F0E6] sm:text-6xl"
        >
          {GREETINGS[index].text}
        </p>
      </div>

      <button
        type="button"
        onClick={dismiss}
        className="absolute right-6 bottom-6 cursor-pointer font-mono text-[11px] tracking-wider text-[#6E6B64] uppercase transition-colors hover:text-[#F5F0E6]"
      >
        Skip intro [esc]
      </button>
    </div>
  );
}
