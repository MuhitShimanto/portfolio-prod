"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PortfolioPayload } from "@/lib/portfolio-data";

gsap.registerPlugin(ScrollTrigger);

const PATH_SAMPLES = 200;

function getLayoutRect(el: HTMLElement, root: HTMLElement) {
  let left = 0;
  let top = 0;
  let curr: HTMLElement | null = el;
  while (curr && curr !== root) {
    left += curr.offsetLeft;
    top += curr.offsetTop;
    curr = curr.offsetParent as HTMLElement | null;
  }
  return {
    left,
    top,
    right: left + el.offsetWidth,
    bottom: top + el.offsetHeight,
    centerX: left + el.offsetWidth / 2,
    centerY: top + el.offsetHeight / 2,
  };
}

interface TimelineNode {
  x: number;
  y: number;
  cardEdgeX: number;
  connectorLen: number;
}

interface SamplePoint {
  x: number;
  y: number;
}

export function EducationSection({
  education,
}: {
  education: PortfolioPayload["education"];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const progressPathRef = useRef<SVGPathElement>(null);
  const ballRef = useRef<SVGGElement>(null);
  const connectorRefs = useRef<Array<SVGLineElement | null>>([]);
  const nodeDotRefs = useRef<Array<SVGCircleElement | null>>([]);
  const pulseRingRefs = useRef<Array<SVGCircleElement | null>>([]);
  const cardBoxRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cardGlowRefs = useRef<Array<HTMLDivElement | null>>([]);

  const activeIndexRef = useRef<number>(-1);
  const lastWidthRef = useRef<number>(0);
  const totalLengthRef = useRef<number>(0);
  const samplesRef = useRef<SamplePoint[]>([]);
  const nodesRef = useRef<TimelineNode[]>([]);

  const [svgMetrics, setSvgMetrics] = useState<{
    width: number;
    height: number;
    d: string;
    nodes: TimelineNode[];
  }>({ width: 0, height: 0, d: "", nodes: [] });

  const measurePath = useCallback((force = false) => {
    const container = timelineRef.current;
    if (!container) return;

    const width = Math.ceil(container.offsetWidth);
    // Skip mobile URL-bar-triggered height-only jank when width has not changed
    if (!force && lastWidthRef.current > 0 && Math.abs(width - lastWidthRef.current) < 2) {
      return;
    }

    const cards = Array.from(
      container.querySelectorAll<HTMLElement>(".edu-card-box")
    );
    if (cards.length === 0) return;

    lastWidthRef.current = width;
    const isDesktop = window.innerWidth >= 768;
    const height = Math.ceil(container.offsetHeight);
    const centerX = width / 2;
    const waveOffset = isDesktop ? 22 : 0;

    const nodes: TimelineNode[] = cards.map((card, i) => {
      const r = getLayoutRect(card, container);
      const isLeft = i % 2 === 0;
      const x = isDesktop ? centerX + (isLeft ? -waveOffset : waveOffset) : 12;
      const cardEdgeX = isDesktop ? (isLeft ? r.right : r.left) : r.left;
      return {
        x,
        y: r.centerY,
        cardEdgeX,
        connectorLen: Math.abs(cardEdgeX - x),
      };
    });

    let d = `M ${nodes[0].x} ${nodes[0].y}`;
    for (let i = 0; i < nodes.length - 1; i++) {
      const p0 = nodes[i];
      const p1 = nodes[i + 1];
      const midY = (p0.y + p1.y) / 2;
      d += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
    }

    nodesRef.current = nodes;
    setSvgMetrics({ width, height, d, nodes });
  }, []);

  // Debounced ResizeObserver only (no duplicate window resize listener)
  useEffect(() => {
    measurePath(true);
    const container = timelineRef.current;
    if (!container) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        measurePath(false);
        ScrollTrigger.refresh();
      }, 160);
    });
    ro.observe(container);

    return () => {
      if (timer) clearTimeout(timer);
      ro.disconnect();
    };
  }, [measurePath, education.length]);

  const snapToNearestCard = useCallback((ballY: number, immediate = false) => {
    const nodes = nodesRef.current;
    if (nodes.length === 0) return;

    let nearestIdx = 0;
    let minDist = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = Math.abs(ballY - nodes[i].y);
      if (d < minDist) {
        minDist = d;
        nearestIdx = i;
      }
    }

    if (!immediate && nearestIdx === activeIndexRef.current) return;
    activeIndexRef.current = nearestIdx;

    nodes.forEach((node, i) => {
      const isActive = i === nearestIdx;
      const conn = connectorRefs.current[i];
      const dot = nodeDotRefs.current[i];
      const pulse = pulseRingRefs.current[i];
      const cardBox = cardBoxRefs.current[i];
      const cardGlow = cardGlowRefs.current[i];
      const len = node.connectorLen;

      if (conn) {
        conn.style.strokeDasharray = `${len}`;
        if (immediate) {
          conn.style.strokeDashoffset = isActive ? "0" : `${len}`;
          conn.style.opacity = isActive ? "1" : "0.15";
        } else {
          gsap.to(conn, {
            strokeDashoffset: isActive ? 0 : len,
            opacity: isActive ? 1 : 0.15,
            duration: isActive ? 0.32 : 0.2,
            ease: isActive ? "power3.out" : "power2.in",
            overwrite: "auto",
          });
        }
      }

      if (dot) {
        if (immediate) {
          dot.setAttribute("r", isActive ? "6.5" : "4");
          dot.setAttribute("fill", isActive ? "#455CE9" : "#EFE9DC");
          dot.setAttribute(
            "stroke",
            isActive ? "#455CE9" : "rgba(11, 11, 11, 0.25)"
          );
        } else {
          gsap.to(dot, {
            attr: { r: isActive ? 6.5 : 4 },
            fill: isActive ? "#455CE9" : "#EFE9DC",
            stroke: isActive ? "#455CE9" : "rgba(11, 11, 11, 0.25)",
            duration: 0.26,
            ease: isActive ? "back.out(2)" : "power2.out",
            overwrite: "auto",
          });
        }
      }

      if (pulse && isActive && !immediate) {
        gsap.fromTo(
          pulse,
          { attr: { r: 4 }, opacity: 0.85 },
          {
            attr: { r: 14 },
            opacity: 0,
            duration: 0.55,
            ease: "power2.out",
            overwrite: "auto",
          }
        );
      } else if (pulse && !isActive) {
        gsap.set(pulse, { opacity: 0 });
      }

      // Compositor-only animations: transform + opacity on card, opacity on pre-painted shadow/border overlay
      if (cardBox) {
        const targetVars = {
          opacity: isActive ? 1 : 0.56,
          y: isActive ? -4 : 0,
          scale: isActive ? 1.015 : 1,
        };
        if (immediate) {
          gsap.set(cardBox, targetVars);
        } else {
          gsap.to(cardBox, {
            ...targetVars,
            duration: isActive ? 0.35 : 0.25,
            ease: isActive ? "back.out(1.6)" : "power2.out",
            overwrite: "auto",
          });
        }
      }

      if (cardGlow) {
        if (immediate) {
          gsap.set(cardGlow, { opacity: isActive ? 1 : 0 });
        } else {
          gsap.to(cardGlow, {
            opacity: isActive ? 1 : 0,
            duration: isActive ? 0.35 : 0.25,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
      }
    });
  }, []);

  // Precompute 200 path sample points whenever the SVG path string changes (no per-frame getPointAtLength)
  useEffect(() => {
    const pathEl = progressPathRef.current;
    const ballEl = ballRef.current;
    const nodes = svgMetrics.nodes;
    if (!pathEl || !svgMetrics.d || nodes.length === 0) return;

    const totalLength = pathEl.getTotalLength();
    totalLengthRef.current = totalLength;

    const samples: SamplePoint[] = new Array(PATH_SAMPLES);
    for (let i = 0; i < PATH_SAMPLES; i++) {
      const pt = pathEl.getPointAtLength(
        (i / (PATH_SAMPLES - 1)) * totalLength
      );
      samples[i] = { x: pt.x, y: pt.y };
    }
    samplesRef.current = samples;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pathEl.style.strokeDasharray = "none";
      pathEl.style.strokeDashoffset = "0";
      const lastNode = nodes[nodes.length - 1];
      if (ballEl && lastNode) {
        ballEl.setAttribute(
          "transform",
          `translate(${lastNode.x}, ${lastNode.y})`
        );
        snapToNearestCard(lastNode.y, true);
      }
      return;
    }

    pathEl.style.strokeDasharray = `${totalLength}`;
    pathEl.style.strokeDashoffset = `${totalLength}`;

    const firstNode = nodes[0];
    if (ballEl && firstNode) {
      ballEl.setAttribute(
        "transform",
        `translate(${firstNode.x}, ${firstNode.y})`
      );
      snapToNearestCard(firstNode.y, true);
    }
  }, [svgMetrics.d, svgMetrics.nodes, snapToNearestCard]);

  // Register ScrollTriggers once per education list (never torn down on resize)
  useEffect(() => {
    if (!sectionRef.current || !timelineRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".edu-header", {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "opacity,transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });

      const proxy = { progress: 0 };
      gsap.to(proxy, {
        progress: 1,
        ease: "none",
        scrollTrigger: {
          trigger: timelineRef.current,
          start: "top 68%",
          end: "bottom 68%",
          scrub: 0.3,
        },
        onUpdate: () => {
          const pathEl = progressPathRef.current;
          const ballEl = ballRef.current;
          const samples = samplesRef.current;
          const totalLength = totalLengthRef.current;
          if (!pathEl || samples.length === 0 || totalLength <= 0) return;

          const p = Math.max(0, Math.min(1, proxy.progress));
          pathEl.style.strokeDashoffset = `${totalLength * (1 - p)}`;
          const idx = Math.min(
            samples.length - 1,
            Math.round(p * (samples.length - 1))
          );
          const pt = samples[idx];
          if (ballEl) {
            ballEl.setAttribute("transform", `translate(${pt.x}, ${pt.y})`);
          }
          snapToNearestCard(pt.y);
        },
      });

      const rows = gsap.utils.toArray<HTMLElement>(".edu-row");
      rows.forEach((row) => {
        const card = row.querySelector<HTMLElement>(".edu-card");
        const isLeft = row.dataset.side === "left";

        if (card) {
          gsap.from(card, {
            x: isLeft ? -24 : 24,
            y: 16,
            opacity: 0,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "opacity,transform",
            scrollTrigger: {
              trigger: row,
              start: "top 84%",
              once: true,
            },
          });
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [education.length, snapToNearestCard]);

  return (
    <section
      ref={sectionRef}
      id="education"
      className="overflow-hidden border-b border-[#0B0B0B]/10 bg-[#EFE9DC] py-20 text-[#0B0B0B] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <h2
          style={{ fontFamily: "var(--font-hero)" }}
          className="edu-header text-4xl leading-[1.04] font-bold tracking-[-0.03em] text-[#0B0B0B] sm:text-5xl lg:text-6xl"
        >
          Academic Foundation<span className="text-[#455CE9]">.</span>
        </h2>

        <div ref={timelineRef} className="relative mt-14">
          {/* Curved vertical center SVG timeline + horizontal pulse connectors + progress ball */}
          {svgMetrics.width > 0 && svgMetrics.height > 0 && svgMetrics.d && (
            <svg
              aria-hidden="true"
              width={svgMetrics.width}
              height={svgMetrics.height}
              viewBox={`0 0 ${svgMetrics.width} ${svgMetrics.height}`}
              fill="none"
              className="pointer-events-none absolute inset-0 z-20 overflow-visible"
            >
              {/* Static track */}
              <path
                d={svgMetrics.d}
                stroke="rgba(11, 11, 11, 0.14)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Progressed accent line behind the ball */}
              <path
                ref={progressPathRef}
                d={svgMetrics.d}
                stroke="#455CE9"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Horizontal connector tracks, animated pulse lines, and anchor dots */}
              {svgMetrics.nodes.map((node, idx) => (
                <g key={idx}>
                  <line
                    x1={node.x}
                    y1={node.y}
                    x2={node.cardEdgeX}
                    y2={node.y}
                    stroke="rgba(11, 11, 11, 0.1)"
                    strokeWidth="1.5"
                    strokeDasharray="3 4"
                  />
                  <line
                    ref={(el) => {
                      connectorRefs.current[idx] = el;
                    }}
                    x1={node.x}
                    y1={node.y}
                    x2={node.cardEdgeX}
                    y2={node.y}
                    stroke="#455CE9"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle
                    ref={(el) => {
                      pulseRingRefs.current[idx] = el;
                    }}
                    cx={node.cardEdgeX}
                    cy={node.y}
                    r="4"
                    fill="#455CE9"
                    fillOpacity="0.25"
                    stroke="#455CE9"
                    strokeWidth="1.5"
                    style={{ opacity: 0 }}
                  />
                  <circle
                    ref={(el) => {
                      nodeDotRefs.current[idx] = el;
                    }}
                    cx={node.x}
                    cy={node.y}
                    r="4"
                    fill="#EFE9DC"
                    stroke="rgba(11, 11, 11, 0.25)"
                    strokeWidth="2"
                  />
                </g>
              ))}

              {/* Travelling progress ball */}
              <g ref={ballRef}>
                <circle r="11" fill="#455CE9" fillOpacity="0.18" />
                <circle
                  r="6"
                  fill="#455CE9"
                  stroke="#FAF7F0"
                  strokeWidth="2"
                />
              </g>
            </svg>
          )}

          <div className="relative z-10 space-y-12 md:space-y-16">
            {education.map((edu, index) => {
              const isLeft = index % 2 === 0;

              return (
                <div
                  key={edu.id}
                  data-side={isLeft ? "left" : "right"}
                  className="edu-row relative pl-10 md:grid md:grid-cols-2 md:items-start md:gap-20 md:pl-0 lg:gap-28"
                >
                  {/* Education card (alternates left / right on md+) */}
                  <div
                    className={`edu-card relative ${
                      isLeft
                        ? "md:col-start-1 md:row-start-1"
                        : "md:col-start-2 md:row-start-1"
                    }`}
                  >
                    <div
                      ref={(el) => {
                        cardBoxRefs.current[index] = el;
                      }}
                      className="edu-card-box relative rounded-xl border border-[#0B0B0B]/12 bg-[#FAF7F0] p-6"
                    >
                      {/* Active accent border + shadow overlay (compositor-only opacity fade) */}
                      <div
                        ref={(el) => {
                          cardGlowRefs.current[index] = el;
                        }}
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-px rounded-xl border border-[#455CE9]/55 opacity-0 shadow-[0_14px_32px_-14px_rgba(69,92,233,0.28)]"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#455CE9]/25 bg-[#EFE9DC]/65 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#455CE9]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#455CE9]" />
                          {edu.period}
                        </span>
                        <span className="font-mono text-[11px] text-[#5A564E]">
                          {edu.location}
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-semibold text-[#0B0B0B]">
                        {edu.degree}
                      </h3>
                      <p className="mt-0.5 text-sm font-medium text-[#5A564E]">
                        {edu.institution}
                      </p>

                      {edu.showGrade && edu.grade && (
                        <p className="mt-1.5 font-mono text-xs font-medium text-[#455CE9]">
                          {edu.grade}
                        </p>
                      )}

                      <p className="mt-3 text-sm leading-relaxed text-[#4A4740]">
                        {edu.description}
                      </p>

                      {edu.highlights.length > 0 && (
                        <ul className="mt-4 space-y-1.5">
                          {edu.highlights.map((item, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2.5 text-sm text-[#0B0B0B]/90"
                            >
                              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#455CE9]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {edu.coursework.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-1.5">
                          {edu.coursework.map((course) => (
                            <span
                              key={course}
                              className="rounded border border-[#0B0B0B]/12 bg-[#EFE9DC]/65 px-2 py-0.5 font-mono text-[11px] text-[#4A4740]"
                            >
                              {course}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
