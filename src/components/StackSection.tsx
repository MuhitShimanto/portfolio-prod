import { OrbitTechLoader } from "@/components/OrbitTechLoader";
import { ScrollReveal } from "@/components/ScrollReveal";
import { StackMarquee } from "@/components/StackMarquee";
import { TechLogo } from "@/components/TechLogos";
import type { PortfolioPayload } from "@/lib/portfolio-data";

export function StackSection({
  skills,
}: {
  skills: PortfolioPayload["skills"];
}) {
  const grouped = skills.reduce<Record<string, PortfolioPayload["skills"]>>(
    (acc, skill) => {
      if (!acc[skill.category]) acc[skill.category] = [];
      acc[skill.category].push(skill);
      return acc;
    },
    {}
  );

  return (
    <section
      id="stack"
      className="bg-saas-grid-light border-b border-[#0B0B0B]/10 bg-[#F5F0E6] text-[#0B0B0B]"
    >
      {/* Kinetic Tech-Stack Marquee Ticker */}
      <StackMarquee skills={skills} />

      <ScrollReveal selector=".stack-reveal" stagger={0.08}>
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-24">
          <h2
            style={{ fontFamily: "var(--font-hero)" }}
            className="stack-reveal text-4xl leading-[1.04] font-bold tracking-[-0.03em] text-[#0B0B0B] sm:text-5xl lg:text-6xl"
          >
            Tools &amp; Architecture<span className="text-[#455CE9]">.</span>
          </h2>

          {/* Centered Large 3D Tech Orbit (dynamically loaded client island) */}
          <div className="stack-reveal mt-10 flex justify-center">
            <OrbitTechLoader skills={skills} />
          </div>

          {/* Categorized Stack Cards (pure Server Component markup) */}
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(grouped).map(([category, items]) => (
              <div key={category} className="stack-reveal">
                <div className="relative h-full rounded-2xl border border-[#0B0B0B]/10 bg-[#FAF7F0] p-6 shadow-[0_8px_24px_-12px_rgba(11,11,11,0.08)] ring-1 ring-inset ring-white/80 transition-[border-color,background-color,box-shadow] duration-300 hover:border-[#455CE9]/35 hover:bg-white hover:shadow-[0_16px_36px_-16px_rgba(69,92,233,0.18)]">
                  <div className="flex items-center justify-between border-b border-[#0B0B0B]/8 pb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#455CE9]"
                        aria-hidden="true"
                      />
                      <h3 className="font-mono text-xs font-semibold tracking-wider text-[#0B0B0B] uppercase">
                        {category}
                      </h3>
                    </div>
                    <span className="rounded-full border border-[#0B0B0B]/10 bg-[#EFE9DC]/70 px-2 py-0.5 font-mono text-[11px] text-[#5A564E]">
                      {items.length}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {items.map((skill) => (
                      <span
                        key={skill.id}
                        className="inline-flex h-[34px] items-center gap-1.5 rounded-full border border-[#0B0B0B]/12 bg-[#F5F0E6] px-3.5 text-xs font-medium text-[#0B0B0B] transition-colors duration-200 hover:border-[#455CE9]/45 hover:bg-white"
                      >
                        <TechLogo
                          name={skill.name}
                          imageUrl={skill.imageUrl}
                          className="h-4 w-4 shrink-0 text-[#0B0B0B]"
                        />
                        <span>{skill.name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
