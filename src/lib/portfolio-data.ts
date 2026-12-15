import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export interface HeroMetric {
  label: string;
  value: string;
}

export interface PortfolioPayload {
  profile: {
    id: string;
    name: string;
    roleTitle: string;
    headline: string;
    subheadline: string;
    availabilityBadge: string;
    bio: string;
    location: string;
    email: string;
    whatsappUrl: string | null;
    messengerUrl: string | null;
    bookingUrl: string | null;
    githubUrl: string | null;
    linkedinUrl: string | null;
    twitterUrl: string | null;
    resumeUrl: string | null;
    metrics: HeroMetric[];
    showPreloader: boolean;
    showAvailability: boolean;
    showBookingCta: boolean;
    showHeroBento: boolean;
    showProjects: boolean;
    showExperience: boolean;
    showStack: boolean;
    showContact: boolean;
  };
  navItems: {
    id: string;
    label: string;
    href: string;
    visible: boolean;
    isExternal: boolean;
    order: number;
  }[];
  projects: {
    id: string;
    slug: string;
    title: string;
    tagline: string;
    problemStatement: string;
    description: string;
    category: string;
    techStack: string[];
    liveUrl: string | null;
    repoUrl: string | null;
    backendRepoUrl: string | null;
    imageUrl: string | null;
    images: string[];
    metricsBadge: string | null;
    highlights: string[];
    featured: boolean;
    published: boolean;
    order: number;
  }[];
  experiences: {
    id: string;
    company: string;
    role: string;
    period: string;
    location: string;
    description: string;
    highlights: string[];
    techUsed: string[];
    order: number;
  }[];
  education: {
    id: string;
    institution: string;
    degree: string;
    period: string;
    location: string;
    grade: string | null;
    showGrade: boolean;
    description: string;
    highlights: string[];
    coursework: string[];
    order: number;
  }[];
  skills: {
    id: string;
    name: string;
    category: string;
    iconKey: string;
    imageUrl: string | null;
    proficiency: string;
    order: number;
  }[];
}

const FALLBACK_PORTFOLIO: PortfolioPayload = {
  profile: {
    id: "default",
    name: "Muhit",
    roleTitle: "Full-Stack Engineer",
    headline: "Building fast, tactile software for the modern web.",
    subheadline:
      "Full-stack software engineer crafting low-latency SaaS platforms, intelligent LLM workflows, and crisp interactive interfaces with Next.js, TypeScript, Node.js, and PostgreSQL.",
    availabilityBadge: "Available for Q2/Q3 roles & select SaaS builds",
    bio: "I design and ship ==production-ready web products== and ==AI-powered features== end to end—combining ==fast Next.js interfaces== with ==resilient PostgreSQL backends==, auth, and payments.",
    location: "Remote · GMT+6",
    email: "hello@example.com",
    whatsappUrl: null,
    messengerUrl: null,
    bookingUrl: "https://cal.com",
    githubUrl: "https://github.com/MuhitShimanto",
    linkedinUrl: "https://linkedin.com",
    twitterUrl: "https://x.com",
    resumeUrl: "#",
    metrics: [
      { label: "Shipped Products", value: "18+" },
      { label: "Avg Lighthouse", value: "99" },
      { label: "Years Building", value: "5+" },
      { label: "Uptime SLA", value: "99.9%" },
    ],
    showPreloader: true,
    showAvailability: true,
    showBookingCta: true,
    showHeroBento: true,
    showProjects: true,
    showExperience: true,
    showStack: true,
    showContact: true,
  },
  navItems: [
    { id: "nav-0", label: "About", href: "#about", visible: true, isExternal: false, order: 0 },
    { id: "nav-1", label: "Projects", href: "#projects", visible: true, isExternal: false, order: 1 },
    { id: "nav-2", label: "Education", href: "#education", visible: true, isExternal: false, order: 2 },
    { id: "nav-3", label: "Stack", href: "#stack", visible: true, isExternal: false, order: 3 },
    { id: "nav-4", label: "Contact", href: "#contact", visible: true, isExternal: false, order: 4 },
  ],
  projects: [
    {
      id: "proj-karigor",
      slug: "karigor",
      title: "Karigor",
      tagline:
        "On-demand home services marketplace connecting households with verified technicians, real-time slot scheduling, and Stripe payments.",
      problemStatement:
        "Finding reliable home service technicians (electricians, plumbers, AC repair) often relies on unverified word-of-mouth with opaque pricing, double-booked schedules, and cash-only disputes. Karigor replaces this with a verified multi-role marketplace featuring conflict-free slot booking, transparent service catalogs, and end-to-end online checkout.",
      description:
        "Built a full-stack on-demand services platform with a Next.js 16 (App Router) + React 19 frontend and a modular Express + Prisma + PostgreSQL REST API. Supports dedicated Customer, Technician, and Admin portals with real-time availability validation, Stripe Checkout payments, automated rating aggregation, and OpenAPI/Swagger documentation.",
      category: "Full-Stack",
      techStack: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "Tailwind CSS",
        "shadcn/ui",
        "TanStack Query",
        "Zustand",
        "Express.js",
        "PostgreSQL",
        "Prisma",
        "Stripe",
        "Zod",
      ],
      liveUrl: "https://karigor-frontend-theta.vercel.app/",
      repoUrl: "https://github.com/MuhitShimanto/karigor-frontend",
      backendRepoUrl: "https://github.com/MuhitShimanto/karigor-api",
      imageUrl: "/images/projects/karigor/1.png",
      images: [
        "/images/projects/karigor/1.png",
        "/images/projects/karigor/2.png",
        "/images/projects/karigor/3.png",
        "/images/projects/karigor/4.png",
      ],
      metricsBadge: "3-Role Marketplace · Stripe",
      highlights: [
        "3-Role RBAC Portals — Dedicated Customer, Verified Technician, and Admin dashboards with JWT auth, middleware route guards, and platform moderation (ban/unban, category & global order control).",
        "Conflict-Free Slot Scheduling — Availability calendar with automated overlap and past-time validation, full booking lifecycle (Accept → In Progress → Complete), and flexible cancellation that auto-releases reserved slots.",
        "Stripe Checkout & Refund Workflow — Secure Stripe payment sessions for accepted bookings with real-time payment status tracking and automated refund flagging on eligible cancellations.",
        "Multi-Criteria Search & Verified Reviews — Filter services and technicians by category, location, price, and rating with pagination, plus real-time technician rating recalculation after completed jobs.",
      ],
      featured: true,
      published: true,
      order: 1,
    },
    {
      id: "proj-unimanage",
      slug: "unimanage",
      title: "UniManage",
      tagline:
        "Full-stack University Management System with transaction-safe course registration, CGPA transcripts, and tuition payments.",
      problemStatement:
        "Universities frequently struggle with fragmented spreadsheets, race-condition seat overbooking during enrollment rushes, and manual GPA and tuition tracking. UniManage unifies the entire academic lifecycle into a role-based ERP with atomic enrollment transactions, automated transcripts, and integrated online fee collection.",
      description:
        "Engineered a production-grade academic ERP combining a Next.js + TanStack Query + Recharts frontend with an Express, TypeScript, Prisma, PostgreSQL (Neon), and Redis backend. Serves Students, Instructors, and Administrators with Google OAuth + JWT rotation, Cloudinary syllabus uploads, SSLCommerz tuition payments, soft deletes, and audit logging.",
      category: "Full-Stack",
      techStack: [
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "TanStack Query",
        "Recharts",
        "Zustand",
        "Express.js",
        "PostgreSQL",
        "Prisma",
        "Redis",
        "Cloudinary",
        "SSLCommerz",
      ],
      liveUrl: "https://university-management-frontend-tawny.vercel.app/",
      repoUrl: "https://github.com/MuhitShimanto/UniManage-frontend",
      backendRepoUrl: "https://github.com/MuhitShimanto/UniManage",
      imageUrl: "/images/projects/unimanage/1.png",
      images: [
        "/images/projects/unimanage/1.png",
        "/images/projects/unimanage/2.png",
        "/images/projects/unimanage/3.png",
        "/images/projects/unimanage/4.png",
      ],
      metricsBadge: "Academic ERP · SSLCommerz",
      highlights: [
        "Transaction-Safe Course Registration — Atomic Prisma $transaction checks for section seat capacity, course prerequisite validation, duplicate prevention, and semester credit caps to eliminate enrollment race conditions.",
        "Complete Academic Lifecycle & CGPA Engine — Manages departments, programs, courses with Cloudinary PDF syllabi, bulk attendance tracking, grading, and automated credit-weighted GPA/CGPA transcript generation.",
        "SSLCommerz Tuition Gateway & Finance Analytics — End-to-end online tuition checkout with session and IPN payment validation, paired with Recharts financial and enrollment dashboards for admins.",
        "Production Backend Hardening — 3-role RBAC (Student, Instructor, Admin), Google OAuth + JWT access/refresh rotation, Redis caching with in-memory fallback, soft deletes, audit logs, and Swagger API docs.",
      ],
      featured: true,
      published: true,
      order: 2,
    },
  ],
  experiences: [
    {
      id: "exp-1",
      company: "Vektor Labs",
      role: "Senior Full-Stack Engineer",
      period: "2024 — Present",
      location: "Remote",
      description:
        "Leading frontend architecture and core SaaS product surfaces for a developer-first cloud workflow platform.",
      highlights: [
        "Migrated legacy SPA to Next.js App Router with ISR, cutting TTFB by 58%.",
        "Designed the real-time collaborative canvas and deployment log streamer.",
      ],
      techUsed: ["Next.js", "TypeScript", "PostgreSQL", "GSAP", "Motion"],
      order: 1,
    },
    {
      id: "exp-2",
      company: "Kinetix Cloud",
      role: "Frontend Software Engineer",
      period: "2022 — 2024",
      location: "Remote",
      description:
        "Owned the analytics dashboard, billing portal, and internal design system serving 25k+ monthly active teams.",
      highlights: [
        "Built a virtualized data-grid rendering 100k+ rows at a locked 60fps.",
        "Reduced bundle size by 34% via route-level code splitting and tree-shaking.",
      ],
      techUsed: ["React", "TypeScript", "Tailwind CSS", "GraphQL", "Prisma"],
      order: 2,
    },
    {
      id: "exp-3",
      company: "Studio North",
      role: "Full-Stack Developer",
      period: "2020 — 2022",
      location: "Dhaka / Remote",
      description:
        "Delivered custom SaaS MVPs, e-commerce storefronts, and headless CMS platforms for early-stage startups.",
      highlights: [
        "Shipped 9 client web applications from Figma prototypes to production.",
        "Integrated Stripe, OAuth, and automated CI/CD pipelines.",
      ],
      techUsed: ["Next.js", "Node.js", "PostgreSQL", "Redis"],
      order: 3,
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "University Name (Edit in Admin)",
      degree: "B.Sc. in Computer Science & Engineering",
      period: "2022 — Present",
      location: "Dhaka, Bangladesh",
      grade: "CGPA: 3.80 / 4.00",
      showGrade: true,
      description:
        "Undergraduate focus on full-stack web architecture, algorithms, database systems, and human-computer interaction.",
      highlights: [
        "Built full-stack SaaS and portfolio projects using Next.js, TypeScript, and PostgreSQL",
        "Active contributor to campus software engineering & competitive programming circles",
      ],
      coursework: ["Data Structures", "Algorithms", "DBMS", "Operating Systems", "Software Engineering"],
      order: 1,
    },
    {
      id: "edu-2",
      institution: "College Name (Edit in Admin)",
      degree: "Higher Secondary Certificate (HSC) — Science",
      period: "2019 — 2021",
      location: "Bangladesh",
      grade: "GPA: 5.00 / 5.00",
      showGrade: true,
      description:
        "Completed higher secondary education in Science with strong foundations in mathematics, physics, and ICT.",
      highlights: [
        "Focused on analytical problem solving, higher mathematics, and introductory programming",
      ],
      coursework: ["Higher Mathematics", "Physics", "Chemistry", "ICT"],
      order: 2,
    },
    {
      id: "edu-3",
      institution: "High School Name (Edit in Admin)",
      degree: "Secondary School Certificate (SSC) — Science",
      period: "2017 — 2019",
      location: "Bangladesh",
      grade: "GPA: 5.00 / 5.00",
      showGrade: true,
      description:
        "Built early curiosity in computing, web fundamentals, and logical reasoning.",
      highlights: ["Graduated with distinction in Science and Mathematics"],
      coursework: ["Mathematics", "General Science", "Computer Basics"],
      order: 3,
    },
  ],
  skills: [
    { id: "sk-1", name: "TypeScript", category: "Languages", iconKey: "code", imageUrl: null, proficiency: "Core", order: 1 },
    { id: "sk-2", name: "JavaScript", category: "Languages", iconKey: "code", imageUrl: null, proficiency: "Core", order: 2 },
    { id: "sk-3", name: "Java", category: "Languages", iconKey: "code", imageUrl: null, proficiency: "Production", order: 3 },
    { id: "sk-4", name: "Python", category: "Languages", iconKey: "terminal", imageUrl: null, proficiency: "Production", order: 4 },
    { id: "sk-5", name: "Next.js", category: "Frontend", iconKey: "layers", imageUrl: null, proficiency: "Core", order: 5 },
    { id: "sk-6", name: "React.js", category: "Frontend", iconKey: "atom", imageUrl: null, proficiency: "Core", order: 6 },
    { id: "sk-7", name: "Tailwind CSS", category: "Frontend", iconKey: "palette", imageUrl: null, proficiency: "Core", order: 7 },
    { id: "sk-8", name: "HTML5 & CSS3", category: "Frontend", iconKey: "layers", imageUrl: null, proficiency: "Core", order: 8 },
    { id: "sk-9", name: "DaisyUI", category: "Frontend", iconKey: "palette", imageUrl: null, proficiency: "Production", order: 9 },
    { id: "sk-10", name: "Node.js", category: "Backend & Database", iconKey: "server", imageUrl: null, proficiency: "Core", order: 10 },
    { id: "sk-11", name: "Express.js", category: "Backend & Database", iconKey: "server", imageUrl: null, proficiency: "Core", order: 11 },
    { id: "sk-12", name: "PostgreSQL", category: "Backend & Database", iconKey: "database", imageUrl: null, proficiency: "Core", order: 12 },
    { id: "sk-13", name: "MongoDB", category: "Backend & Database", iconKey: "database", imageUrl: null, proficiency: "Core", order: 13 },
    { id: "sk-14", name: "MySQL", category: "Backend & Database", iconKey: "database", imageUrl: null, proficiency: "Production", order: 14 },
    { id: "sk-15", name: "Prisma ORM", category: "Backend & Database", iconKey: "box", imageUrl: null, proficiency: "Core", order: 15 },
    { id: "sk-16", name: "Git & GitHub", category: "Tools & Design", iconKey: "terminal", imageUrl: null, proficiency: "Core", order: 16 },
    { id: "sk-17", name: "Firebase", category: "Tools & Design", iconKey: "zap", imageUrl: null, proficiency: "Production", order: 17 },
    { id: "sk-18", name: "Postman", category: "Tools & Design", iconKey: "server", imageUrl: null, proficiency: "Production", order: 18 },
    { id: "sk-19", name: "Vercel & Netlify", category: "Tools & Design", iconKey: "sparkles", imageUrl: null, proficiency: "Production", order: 19 },
    { id: "sk-20", name: "Figma", category: "Tools & Design", iconKey: "grid", imageUrl: null, proficiency: "Production", order: 20 },
    { id: "sk-21", name: "Illustrator & Photoshop", category: "Tools & Design", iconKey: "palette", imageUrl: null, proficiency: "Tools", order: 21 },
  ],
};

function parseMetrics(raw: unknown): HeroMetric[] {
  if (!Array.isArray(raw)) return FALLBACK_PORTFOLIO.profile.metrics;
  return raw
    .filter(
      (item): item is HeroMetric =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as HeroMetric).label === "string" &&
        typeof (item as HeroMetric).value === "string"
    )
    .slice(0, 6);
}

async function withDbRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (retries > 0) {
      await new Promise((r) => setTimeout(r, 750));
      return withDbRetry(fn, retries - 1);
    }
    throw err;
  }
}

/**
 * Cached public portfolio payload using Next.js 16 `'use cache'` + `cacheTag`.
 * Revalidated on-demand from `/admin` Server Actions via `updateTag("portfolio-data")`.
 */
export async function getPortfolioData(): Promise<PortfolioPayload> {
  "use cache";
  cacheTag("portfolio-data");
  cacheLife("max");

  try {
    const [profileRow, navItems, projects, experiences, education, skills] = await withDbRetry(() =>
      Promise.all([
        prisma.siteProfile.findUnique({ where: { id: "default" } }),
        prisma.navItem.findMany({ where: { visible: true }, orderBy: { order: "asc" } }),
        prisma.project.findMany({ where: { published: true }, orderBy: { order: "asc" } }),
        prisma.experience.findMany({ orderBy: { order: "asc" } }),
        prisma.education.findMany({ orderBy: { order: "asc" } }),
        prisma.skill.findMany({ orderBy: { order: "asc" } }),
      ])
    );

    if (!profileRow) {
      return FALLBACK_PORTFOLIO;
    }

    return {
      profile: {
        ...profileRow,
        metrics: parseMetrics(profileRow.metrics),
      },
      navItems,
      projects,
      experiences,
      education,
      skills: skills.map((s) => ({
        ...s,
        imageUrl: s.imageUrl?.includes("img.icons8.com") ? null : s.imageUrl,
      })),
    };
  } catch {
    return FALLBACK_PORTFOLIO;
  }
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cacheTag("portfolio-data");
  cacheLife("max");

  try {
    const project = await prisma.project.findFirst({
      where: { slug, published: true },
    });
    if (project) return project;
  } catch {
    // Fallback below
  }
  return FALLBACK_PORTFOLIO.projects.find((p) => p.slug === slug) ?? null;
}

export async function getPublishedProjectSlugs(): Promise<{ slug: string }[]> {
  try {
    const rows = await prisma.project.findMany({
      where: { published: true },
      select: { slug: true },
    });
    if (rows.length > 0) return rows;
  } catch {
    // Fallback below
  }
  return FALLBACK_PORTFOLIO.projects.map((p) => ({ slug: p.slug }));
}

export interface SitemapData {
  homeLastModified: Date;
  projects: {
    slug: string;
    updatedAt: Date;
    images: string[];
  }[];
}

const FALLBACK_LAST_MODIFIED = new Date("2026-04-01T00:00:00.000Z");

function normalizeProjectImages(
  images: string[],
  imageUrl: string | null
): string[] {
  const candidates =
    images.length > 0 ? images : imageUrl ? [imageUrl] : [];
  return candidates.filter(
    (img) => img.startsWith("/") || img.startsWith("http")
  );
}

export async function getSitemapData(): Promise<SitemapData> {
  "use cache";
  cacheTag("portfolio-data");
  cacheLife("max");

  try {
    const [profileRow, projectRows] = await withDbRetry(() =>
      Promise.all([
        prisma.siteProfile.findUnique({
          where: { id: "default" },
          select: { updatedAt: true },
        }),
        prisma.project.findMany({
          where: { published: true },
          orderBy: { order: "asc" },
          select: {
            slug: true,
            updatedAt: true,
            images: true,
            imageUrl: true,
          },
        }),
      ])
    );

    const projects =
      projectRows.length > 0
        ? projectRows.map((p) => ({
            slug: p.slug,
            updatedAt: p.updatedAt,
            images: normalizeProjectImages(p.images, p.imageUrl),
          }))
        : FALLBACK_PORTFOLIO.projects.map((p) => ({
            slug: p.slug,
            updatedAt: FALLBACK_LAST_MODIFIED,
            images: normalizeProjectImages(p.images, p.imageUrl),
          }));

    const timestamps = [
      ...(profileRow?.updatedAt ? [profileRow.updatedAt.getTime()] : []),
      ...projects.map((p) => p.updatedAt.getTime()),
    ];

    const homeLastModified =
      timestamps.length > 0
        ? new Date(Math.max(...timestamps))
        : FALLBACK_LAST_MODIFIED;

    return { homeLastModified, projects };
  } catch {
    return {
      homeLastModified: FALLBACK_LAST_MODIFIED,
      projects: FALLBACK_PORTFOLIO.projects.map((p) => ({
        slug: p.slug,
        updatedAt: FALLBACK_LAST_MODIFIED,
        images: normalizeProjectImages(p.images, p.imageUrl),
      })),
    };
  }
}
