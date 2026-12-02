"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const DynamicCardSwapDeck = dynamic(
  () =>
    import("@/components/CardSwap").then(({ CardSwap, Card }) => {
      function Deck({
        items,
        isDesktop,
      }: {
        items: CapabilityItem[];
        isDesktop: boolean;
      }) {
        return (
          <CardSwap
            width={isDesktop ? 360 : 268}
            height={isDesktop ? 325 : 295}
            cardDistance={isDesktop ? 38 : 20}
            verticalDistance={isDesktop ? 40 : 26}
            delay={4200}
            draggable={true}
            skewAmount={isDesktop ? 5 : 4}
            easing="elastic"
          >
            {items.map((cap) => (
              <Card
                key={cap.number}
                className="cursor-grab overflow-hidden shadow-[0_24px_50px_-20px_rgba(11,11,11,0.28)] active:cursor-grabbing"
              >
                <div className="relative h-[54%] w-full overflow-hidden bg-[#141414]">
                  <Image
                    src={cap.image}
                    alt={cap.alt}
                    fill
                    draggable={false}
                    sizes="(max-width: 640px) 280px, 380px"
                    className="pointer-events-none object-cover select-none"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-[#0B0B0B]/85 px-2.5 py-1 font-mono text-[10px] font-medium tracking-wider text-[#F5F0E6]">
                    {cap.number} · {cap.tag}
                  </span>
                </div>

                <div className="flex h-[46%] flex-col justify-center bg-[#FAF7F0] px-5 py-4 sm:px-6">
                  <h3
                    style={{ fontFamily: "var(--font-hero)" }}
                    className="text-lg font-bold tracking-[-0.02em] text-[#0B0B0B] sm:text-xl"
                  >
                    {cap.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4A4740] sm:text-sm">
                    {cap.description}
                  </p>
                </div>
              </Card>
            ))}
          </CardSwap>
        );
      }
      return Deck;
    }),
  {
    ssr: false,
    loading: () => (
      <div className="h-[295px] w-[268px] rounded-2xl border border-[#0B0B0B]/12 bg-[#FAF7F0] shadow-sm sm:h-[325px] sm:w-[360px]" />
    ),
  }
);

export interface CapabilityItem {
  number: string;
  tag: string;
  title: string;
  image: string;
  alt: string;
  description: string;
}

const subscribeDesktopQuery = (onStoreChange: () => void) => {
  const mql = window.matchMedia("(min-width: 640px)");
  mql.addEventListener("change", onStoreChange);
  return () => mql.removeEventListener("change", onStoreChange);
};

const getDesktopSnapshot = () =>
  window.matchMedia("(min-width: 640px)").matches;

const getDesktopServerSnapshot = () => true;

export function AboutCardDeck({ items }: { items: CapabilityItem[] }) {
  const isDesktop = useSyncExternalStore(
    subscribeDesktopQuery,
    getDesktopSnapshot,
    getDesktopServerSnapshot
  );

  return (
    <div className="-translate-x-5 translate-y-7 sm:-translate-x-9 sm:translate-y-9">
      <DynamicCardSwapDeck items={items} isDesktop={isDesktop} />
    </div>
  );
}
