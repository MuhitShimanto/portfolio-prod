"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

interface ProjectImageCarouselProps {
  images: string[];
  title: string;
}

export function ProjectImageCarousel({ images, title }: ProjectImageCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;

    const handleSelect = () => {
      setCurrent(api.selectedScrollSnap());
    };

    api.on("select", handleSelect);
    api.on("reInit", handleSelect);

    return () => {
      api.off("select", handleSelect);
      api.off("reInit", handleSelect);
    };
  }, [api]);

  if (images.length === 0) return null;

  const formatIndex = (n: number) => String(n + 1).padStart(2, "0");
  const totalFormatted = String(images.length).padStart(2, "0");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
          Product Screens
        </span>
        <span className="font-mono text-xs text-[#F5F0E6]">
          {formatIndex(current)} <span className="text-[#6E6B64]">/ {totalFormatted}</span>
        </span>
      </div>

      <div className="rounded-2xl border border-white/12 bg-gradient-to-b from-[#1A1A1A] to-[#121212] p-2.5 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-inset ring-white/[0.08] sm:p-3">
        <Carousel
          setApi={setApi}
          opts={{ loop: true, align: "start" }}
          className="group relative w-full"
        >
          <CarouselContent className="-ml-0">
            {images.map((src, idx) => (
              <CarouselItem key={`${src}-${idx}`} className="pl-0">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#0E0E0E] ring-1 ring-white/10">
                  <Image
                    src={src}
                    alt={`${title} screenshot ${idx + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 896px"
                    preload={idx === 0}
                    className="object-cover object-top"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {images.length > 1 && (
            <>
              <CarouselPrevious
                aria-label="Previous project screenshot"
                className="left-3 size-9 border-white/15 bg-[#0B0B0B]/85 text-[#F5F0E6] transition-colors hover:border-[#455CE9] hover:bg-[#455CE9] hover:text-[#F5F0E6]"
              />
              <CarouselNext
                aria-label="Next project screenshot"
                className="right-3 size-9 border-white/15 bg-[#0B0B0B]/85 text-[#F5F0E6] transition-colors hover:border-[#455CE9] hover:bg-[#455CE9] hover:text-[#F5F0E6]"
              />
            </>
          )}
        </Carousel>
      </div>

      {images.length > 1 && (
        <div
          className="grid grid-cols-4 gap-2.5 sm:gap-3"
          role="tablist"
          aria-label={`${title} screenshot thumbnails`}
        >
          {images.map((src, idx) => {
            const active = idx === current;
            return (
              <button
                key={`thumb-${src}-${idx}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View screenshot ${idx + 1}`}
                onClick={() => api?.scrollTo(idx)}
                className={cn(
                  "cursor-pointer rounded-xl border p-1 transition-[border-color,background-color,opacity]",
                  active
                    ? "border-[#455CE9]/80 bg-[#455CE9]/15 ring-1 ring-[#455CE9]/40"
                    : "border-white/10 bg-white/[0.04] opacity-65 hover:border-white/25 hover:opacity-100"
                )}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#0E0E0E]">
                  <Image
                    src={src}
                    alt={`${title} thumbnail ${idx + 1}`}
                    fill
                    sizes="(max-width: 768px) 25vw, 220px"
                    className="object-cover object-top"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
