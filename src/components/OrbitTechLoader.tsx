"use client";

import dynamic from "next/dynamic";
import type { PortfolioPayload } from "@/lib/portfolio-data";

const OrbitTech = dynamic(
  () => import("@/components/OrbitTech").then((m) => m.OrbitTech),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[382px] w-full max-w-[780px] items-center justify-center sm:h-[462px]">
        <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#0B0B0B]/20 bg-[#0B0B0B] text-center text-[#F5F0E6] shadow-md sm:h-32 sm:w-32">
          <span className="font-mono text-[10px] tracking-widest text-[#A3A098] uppercase sm:text-[11px]">
            Core
          </span>
          <span className="mt-0.5 font-mono text-xs font-semibold sm:text-sm">
            STACK
          </span>
        </div>
      </div>
    ),
  }
);

export function OrbitTechLoader({
  skills,
}: {
  skills: PortfolioPayload["skills"];
}) {
  return <OrbitTech skills={skills} />;
}
