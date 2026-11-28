import Link from "next/link";
import { notFound } from "next/navigation";
import { PixelArrowRight, PixelArrowUpRight, PixelCorners } from "@/components/PixelIcons";
import { getProjectBySlug, getPublishedProjectSlugs } from "@/lib/portfolio-data";

export async function generateStaticParams() {
  return getPublishedProjectSlugs();
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F0E6]">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#A3A098] transition-colors hover:text-[#F5F0E6]"
        >
          ← Back to Portfolio
        </Link>

        <div className="mt-8 border-b border-[#F5F0E6]/10 pb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
              {project.category}
            </span>
            {project.metricsBadge && (
              <span className="border border-[#F5F0E6]/15 bg-[#121212] px-2.5 py-0.5 font-mono text-xs text-[#F5F0E6]">
                {project.metricsBadge}
              </span>
            )}
          </div>

          <h1
            style={{ fontFamily: "var(--font-hero)" }}
            className="mt-3 text-4xl font-semibold tracking-tight text-[#F5F0E6] sm:text-5xl"
          >
            {project.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[#A3A098]">{project.tagline}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#455CE9] px-4 py-2 text-xs font-semibold text-[#F5F0E6] transition-colors hover:bg-[#354AD4]"
              >
                Visit Live Site
                <PixelArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#F5F0E6]/15 bg-[#121212] px-4 py-2 font-mono text-xs text-[#F5F0E6] hover:border-[#F5F0E6]/35"
              >
                Source Repository
                <PixelArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-10 space-y-10">
          <div>
            <h2 className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
              Overview
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#F5F0E6]/90">
              {project.description}
            </p>
          </div>

          {project.highlights.length > 0 && (
            <div className="relative border border-[#F5F0E6]/10 bg-[#121212] p-6">
              <PixelCorners />
              <h2 className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
                Engineering Highlights
              </h2>
              <ul className="mt-4 space-y-3">
                {project.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-[#F5F0E6]/90">
                    <PixelArrowRight className="mt-1 h-3 w-3 shrink-0 text-[#F5F0E6]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="font-mono text-xs tracking-widest text-[#A3A098] uppercase">
              Tech Stack
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="border border-[#F5F0E6]/10 bg-[#121212] px-3 py-1 font-mono text-xs text-[#F5F0E6]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
