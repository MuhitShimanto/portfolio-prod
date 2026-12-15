import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PixelArrowUpRight } from "@/components/PixelIcons";
import { ProjectImageCarousel } from "@/components/ProjectImageCarousel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getPortfolioData,
  getProjectBySlug,
  getPublishedProjectSlugs,
} from "@/lib/portfolio-data";
import {
  absoluteUrl,
  safeJsonLd,
  SITE_ALTERNATE_NAMES,
  SITE_NAME,
} from "@/lib/site";

export async function generateStaticParams() {
  return getPublishedProjectSlugs();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title = project.metricsBadge
    ? `${project.title} — ${project.metricsBadge}`
    : `${project.title} — ${project.category} Project`;
  const description = project.tagline;
  const primaryImage = project.images[0] ?? project.imageUrl;
  const canonical = `/projects/${project.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "article",
      url: canonical,
      title: `${project.title} · ${SITE_NAME}`,
      description,
      ...(primaryImage
        ? {
            images: [
              {
                url: primaryImage,
                width: 1200,
                height: 630,
                alt: `${project.title} — ${project.category} web application by ${SITE_NAME}`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} · ${SITE_NAME}`,
      description,
      ...(primaryImage ? { images: [primaryImage] } : {}),
    },
  };
}

function parseHighlight(item: string): { title: string | null; body: string } {
  const separator = " — ";
  const idx = item.indexOf(separator);
  if (idx === -1) {
    return { title: null, body: item };
  }
  return {
    title: item.slice(0, idx).trim(),
    body: item.slice(idx + separator.length).trim(),
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, { projects: allProjects }] = await Promise.all([
    getProjectBySlug(slug),
    getPortfolioData(),
  ]);

  if (!project) {
    notFound();
  }

  const otherProjects = allProjects.filter((p) => p.slug !== project.slug);

  const galleryImages =
    project.images.length > 0
      ? project.images
      : project.imageUrl
        ? [project.imageUrl]
        : [];

  const projectUrl = absoluteUrl(`/projects/${project.slug}`);
  const primaryImage = galleryImages[0] ? absoluteUrl(galleryImages[0]) : undefined;

  const toIsoString = (value: unknown): string | undefined => {
    if (value instanceof Date) return value.toISOString();
    if (typeof value === "string" && !Number.isNaN(Date.parse(value))) {
      return new Date(value).toISOString();
    }
    return undefined;
  };
  const datePublished =
    "createdAt" in project ? toIsoString(project.createdAt) : undefined;
  const dateModified =
    "updatedAt" in project ? toIsoString(project.updatedAt) : undefined;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: project.title,
      description: project.tagline,
      url: project.liveUrl || projectUrl,
      mainEntityOfPage: projectUrl,
      applicationCategory: "WebApplication",
      operatingSystem: "Web",
      ...(primaryImage ? { image: primaryImage } : {}),
      ...(project.repoUrl ? { codeRepository: project.repoUrl } : {}),
      ...(datePublished ? { datePublished } : {}),
      ...(dateModified ? { dateModified } : {}),
      programmingLanguage: project.techStack,
      author: {
        "@type": "Person",
        "@id": `${absoluteUrl("/")}#person`,
        name: SITE_NAME,
        alternateName: [...SITE_ALTERNATE_NAMES],
        url: absoluteUrl("/"),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: absoluteUrl("/"),
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Projects",
          item: absoluteUrl("/#projects"),
        },
        {
          "@type": "ListItem",
          position: 3,
          name: project.title,
          item: projectUrl,
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F0E6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#A3A098] transition-colors hover:text-[#F5F0E6]"
        >
          ← Back to Portfolio
        </Link>

        {/* Header */}
        <header className="mt-8 border-b border-[#F5F0E6]/10 pb-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge
              variant="outline"
              className="rounded-md border-[#F5F0E6]/15 px-2.5 py-0.5 tracking-widest text-[#A3A098] uppercase"
            >
              {project.category}
            </Badge>
            {project.metricsBadge && (
              <Badge
                variant="secondary"
                className="rounded-md border-[#F5F0E6]/15 bg-[#121212] px-2.5 py-0.5 text-[#F5F0E6]"
              >
                {project.metricsBadge}
              </Badge>
            )}
          </div>

          <h1
            style={{ fontFamily: "var(--font-hero)" }}
            className="mt-4 text-4xl font-semibold tracking-tight text-[#F5F0E6] sm:text-5xl"
          >
            {project.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[#A3A098]">
            {project.tagline}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {project.liveUrl && (
              <Button asChild size="sm" className="px-4 font-semibold">
                <a href={project.liveUrl} target="_blank" rel="noreferrer">
                  Live Website
                  <PixelArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </Button>
            )}
            {project.repoUrl && (
              <Button asChild variant="outline" size="sm" className="px-4 font-mono text-xs">
                <a href={project.repoUrl} target="_blank" rel="noreferrer">
                  Frontend Repo
                  <PixelArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </Button>
            )}
            {project.backendRepoUrl && (
              <Button asChild variant="outline" size="sm" className="px-4 font-mono text-xs">
                <a href={project.backendRepoUrl} target="_blank" rel="noreferrer">
                  Backend Repo
                  <PixelArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </Button>
            )}
          </div>
        </header>

        <div className="mt-10 space-y-12">
          {/* The Problem It Solves */}
          {project.problemStatement && (
            <section>
              <Card className="relative overflow-hidden rounded-2xl border border-[#F5F0E6]/10 bg-gradient-to-b from-[#171717] to-[#121212] py-6 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.8)] ring-1 ring-inset ring-white/[0.06]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#455CE9]/70 to-transparent"
                />
                <CardHeader>
                  <h2
                    style={{ fontFamily: "var(--font-hero)" }}
                    className="text-2xl font-bold tracking-[-0.025em] text-[#F5F0E6] sm:text-3xl"
                  >
                    The Problem It Solves<span className="text-[#455CE9]">.</span>
                  </h2>
                </CardHeader>
                <CardContent>
                  <p className="text-base leading-relaxed text-[#F5F0E6]/90">
                    {project.problemStatement}
                  </p>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Multi-Image Slider */}
          {galleryImages.length > 0 && (
            <section aria-label={`${project.title} product gallery`}>
              <ProjectImageCarousel images={galleryImages} title={project.title} />
            </section>
          )}

          {/* Top Key Features */}
          {project.highlights.length > 0 && (
            <section>
              <h2
                style={{ fontFamily: "var(--font-hero)" }}
                className="text-2xl font-bold tracking-[-0.025em] text-[#F5F0E6] sm:text-3xl"
              >
                Top Key Features<span className="text-[#455CE9]">.</span>
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {project.highlights.map((item, idx) => {
                  const { title, body } = parseHighlight(item);
                  const featureNum = String(idx + 1).padStart(2, "0");

                  return (
                    <Card
                      key={idx}
                      className="gap-3 border-[#F5F0E6]/10 bg-[#121212] py-5 hover:border-[#F5F0E6]/22"
                    >
                      <CardHeader className="gap-1.5 px-5">
                        <span className="font-mono text-[11px] font-semibold tracking-wider text-[#455CE9]">
                          {featureNum}
                        </span>
                        {title && (
                          <CardTitle className="text-base font-semibold text-[#F5F0E6]">
                            {title}
                          </CardTitle>
                        )}
                      </CardHeader>
                      <CardContent className="px-5">
                        <p className="text-sm leading-relaxed text-[#A3A098]">
                          {body}
                        </p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </section>
          )}

          {/* Architecture & Overview */}
          <section>
            <h2
              style={{ fontFamily: "var(--font-hero)" }}
              className="text-2xl font-bold tracking-[-0.025em] text-[#F5F0E6] sm:text-3xl"
            >
              Architecture &amp; Overview<span className="text-[#455CE9]">.</span>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#F5F0E6]/90">
              {project.description}
            </p>
          </section>

          {/* Tech Stack */}
          <section>
            <h2
              style={{ fontFamily: "var(--font-hero)" }}
              className="text-2xl font-bold tracking-[-0.025em] text-[#F5F0E6] sm:text-3xl"
            >
              Tech Stack<span className="text-[#455CE9]">.</span>
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <Badge
                  key={tech}
                  variant="secondary"
                  className="rounded-md border-[#F5F0E6]/12 bg-[#121212] px-3 py-1 font-mono text-xs text-[#F5F0E6]"
                >
                  {tech}
                </Badge>
              ))}
            </div>
          </section>

          {/* More Projects */}
          {otherProjects.length > 0 && (
            <section className="border-t border-[#F5F0E6]/10 pt-10">
              <h2
                style={{ fontFamily: "var(--font-hero)" }}
                className="text-2xl font-bold tracking-[-0.025em] text-[#F5F0E6] sm:text-3xl"
              >
                More Projects<span className="text-[#455CE9]">.</span>
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {otherProjects.map((other) => (
                  <Link
                    key={other.id}
                    href={`/projects/${other.slug}`}
                    className="group block rounded-2xl border border-[#F5F0E6]/10 bg-[#121212] p-5 transition-colors hover:border-[#F5F0E6]/25"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] tracking-widest text-[#A3A098] uppercase">
                        {other.category}
                      </span>
                      <PixelArrowUpRight className="h-3.5 w-3.5 text-[#A3A098] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F5F0E6]" />
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-[#F5F0E6]">
                      {other.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#A3A098]">
                      {other.tagline}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
