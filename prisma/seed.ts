import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const seedEmail = (process.env.SEED_ADMIN_EMAIL || "you@example.com").toLowerCase();
  const seedGithub = process.env.SEED_ADMIN_GITHUB || null;

  await prisma.adminUser.upsert({
    where: { email: seedEmail },
    update: { active: true, ...(seedGithub ? { githubUsername: seedGithub } : {}) },
    create: {
      email: seedEmail,
      githubUsername: seedGithub,
      name: "Portfolio Owner",
      active: true,
    },
  });

  await prisma.siteProfile.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      name: "Muhit",
      roleTitle: "Full-Stack & Frontend Engineer",
      headline: "Building fast, tactile software for the modern web.",
      subheadline:
        "Full-stack engineer crafting low-latency SaaS products, design systems, and crisp interactive interfaces with Next.js, TypeScript, and PostgreSQL.",
      availabilityBadge: "Available for Q2/Q3 roles & select SaaS builds",
      bio: "I specialize in bridging product design and systems engineering—shipping sub-second web applications, fluid motion choreography, and resilient APIs.",
      location: "Remote · GMT+6",
      email: seedEmail,
      bookingUrl: "https://cal.com",
      githubUrl: "https://github.com",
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
  });

  const existingNav = await prisma.navItem.count();
  if (existingNav === 0) {
    await prisma.navItem.createMany({
      data: [
        { label: "Projects", href: "#projects", visible: true, isExternal: false, order: 1 },
        { label: "Education", href: "#education", visible: true, isExternal: false, order: 2 },
        { label: "Stack", href: "#stack", visible: true, isExternal: false, order: 3 },
        { label: "Contact", href: "#contact", visible: true, isExternal: false, order: 4 },
      ],
    });
  } else {
    await prisma.navItem.updateMany({
      where: { href: "#experience" },
      data: { label: "Education", href: "#education" },
    });
  }

  const projects = [
    {
      slug: "pulse-telemetry-saas",
      title: "Pulse Telemetry",
      tagline: "Real-time edge observability & latency analytics platform for distributed APIs.",
      description:
        "Architected a multi-tenant SaaS observability dashboard capable of ingesting 50k+ events/sec with sub-100ms query latencies, custom query filtering, and keyboard-first command navigation.",
      category: "SaaS",
      techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS", "Motion"],
      liveUrl: "https://example.com",
      repoUrl: "https://github.com",
      imageUrl:
        "https://images.unsplash.com/photo-1771923082503-0a3381c46cef?auto=format&fit=crop&w=1200&q=80",
      metricsBadge: "50k+ req/s",
      highlights: [
        "Reduced p95 dashboard query latency by 64% using indexed time-bucket rollups.",
        "Built a keyboard-first Cmd+K command palette with instant fuzzy filtering.",
        "Implemented role-based team workspaces and webhook alerting.",
      ],
      featured: true,
      published: true,
      order: 1,
    },
    {
      slug: "monolith-design-system",
      title: "Monolith UI",
      tagline: "Zero-runtime monochrome component primitives & motion token library.",
      description:
        "Designed and engineered a WCAG-AA accessible React component system with deterministic focus management, CSS-variable theming, and GPU-composited micro-interactions.",
      category: "Frontend",
      techStack: ["React 19", "TypeScript", "Tailwind CSS", "GSAP", "Radix Primitives"],
      liveUrl: "https://example.com",
      repoUrl: "https://github.com",
      imageUrl:
        "https://images.unsplash.com/photo-1781914476939-91a41b914899?auto=format&fit=crop&w=1200&q=80",
      metricsBadge: "4.2k+ stars",
      highlights: [
        "Shipped 32 composable primitives under 14KB gzipped.",
        "Automated visual regression and keyboard-navigation test suite.",
        "Adopted across 6 production SaaS applications.",
      ],
      featured: true,
      published: true,
      order: 2,
    },
    {
      slug: "relay-billing-engine",
      title: "Relay Billing",
      tagline: "Usage-based metering & Stripe webhook orchestration microservice.",
      description:
        "Built an idempotent usage-metering pipeline and customer billing portal handling tiered seats, metered API credits, and automated invoice reconciliation.",
      category: "Full-Stack",
      techStack: ["Next.js", "Node.js", "PostgreSQL", "Stripe", "Docker"],
      liveUrl: "https://example.com",
      repoUrl: "https://github.com",
      imageUrl:
        "https://images.unsplash.com/photo-1601751839329-dd71d6428a5d?auto=format&fit=crop&w=1200&q=80",
      metricsBadge: "$1.4M+ ARR",
      highlights: [
        "Zero double-billing incidents across 1.2M+ processed webhook events.",
        "Self-serve customer portal cut billing support tickets by 48%.",
      ],
      featured: false,
      published: true,
      order: 3,
    },
    {
      slug: "pxl-grid-cli",
      title: "PXL Grid",
      tagline: "Open-source retro pixel SVG icon & dot-matrix generator for web apps.",
      description:
        "A lightweight CLI and web studio for generating crisp, sub-kilobyte SVG pixel icons and procedural dot-matrix backgrounds for dark-mode interfaces.",
      category: "Open Source",
      techStack: ["TypeScript", "SVG", "Canvas API", "Vite"],
      liveUrl: "https://example.com",
      repoUrl: "https://github.com",
      imageUrl:
        "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
      metricsBadge: "1.8k+ npm/wk",
      highlights: [
        "Zero runtime dependencies with tree-shakeable React exports.",
        "Interactive grid editor with instant JSX/SVG clipboard copy.",
      ],
      featured: false,
      published: true,
      order: 4,
    },
  ];

  for (const proj of projects) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: { imageUrl: proj.imageUrl },
      create: proj,
    });
  }

  const existingExp = await prisma.experience.count();
  if (existingExp === 0) {
    await prisma.experience.createMany({
      data: [
        {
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
    });
  }

  const existingSkills = await prisma.skill.count();
  if (existingSkills === 0) {
    await prisma.skill.createMany({
      data: [
        { name: "TypeScript", category: "Languages", iconKey: "code", imageUrl: "https://img.icons8.com/color/96/typescript.png", proficiency: "Core", order: 1 },
        { name: "JavaScript", category: "Languages", iconKey: "code", imageUrl: "https://img.icons8.com/color/96/javascript--v1.png", proficiency: "Core", order: 2 },
        { name: "Java", category: "Languages", iconKey: "code", imageUrl: "https://img.icons8.com/color/96/java-coffee-cup-logo--v1.png", proficiency: "Production", order: 3 },
        { name: "Python", category: "Languages", iconKey: "terminal", imageUrl: "https://img.icons8.com/color/96/python--v1.png", proficiency: "Production", order: 4 },
        { name: "Next.js", category: "Frontend", iconKey: "layers", imageUrl: "https://img.icons8.com/color/96/nextjs.png", proficiency: "Core", order: 5 },
        { name: "React.js", category: "Frontend", iconKey: "atom", imageUrl: "https://img.icons8.com/color/96/react-native.png", proficiency: "Core", order: 6 },
        { name: "Tailwind CSS", category: "Frontend", iconKey: "palette", imageUrl: "https://img.icons8.com/color/96/tailwindcss.png", proficiency: "Core", order: 7 },
        { name: "HTML5 & CSS3", category: "Frontend", iconKey: "layers", imageUrl: "https://img.icons8.com/color/96/html-5--v1.png", proficiency: "Core", order: 8 },
        { name: "DaisyUI", category: "Frontend", iconKey: "palette", imageUrl: "https://img.icons8.com/color/96/css3.png", proficiency: "Production", order: 9 },
        { name: "Node.js", category: "Backend & Database", iconKey: "server", imageUrl: "https://img.icons8.com/color/96/nodejs.png", proficiency: "Core", order: 10 },
        { name: "Express.js", category: "Backend & Database", iconKey: "server", imageUrl: "https://img.icons8.com/color/96/express-js.png", proficiency: "Core", order: 11 },
        { name: "PostgreSQL", category: "Backend & Database", iconKey: "database", imageUrl: "https://img.icons8.com/color/96/postgreesql.png", proficiency: "Core", order: 12 },
        { name: "MongoDB", category: "Backend & Database", iconKey: "database", imageUrl: "https://img.icons8.com/color/96/mongodb.png", proficiency: "Core", order: 13 },
        { name: "MySQL", category: "Backend & Database", iconKey: "database", imageUrl: "https://img.icons8.com/color/96/mysql-logo.png", proficiency: "Production", order: 14 },
        { name: "Prisma ORM", category: "Backend & Database", iconKey: "box", imageUrl: "https://img.icons8.com/color/96/prisma-orm.png", proficiency: "Core", order: 15 },
        { name: "Git & GitHub", category: "Tools & Design", iconKey: "terminal", imageUrl: "https://img.icons8.com/color/96/git.png", proficiency: "Core", order: 16 },
        { name: "Firebase", category: "Tools & Design", iconKey: "zap", imageUrl: "https://img.icons8.com/color/96/firebase.png", proficiency: "Production", order: 17 },
        { name: "Postman", category: "Tools & Design", iconKey: "server", imageUrl: "https://img.icons8.com/external-tal-revivo-color-tal-revivo/96/external-postman-is-the-only-complete-api-development-environment-logo-color-tal-revivo.png", proficiency: "Production", order: 18 },
        { name: "Vercel & Netlify", category: "Tools & Design", iconKey: "sparkles", imageUrl: "https://img.icons8.com/color/96/cloud.png", proficiency: "Production", order: 19 },
        { name: "Figma", category: "Tools & Design", iconKey: "grid", imageUrl: "https://img.icons8.com/color/96/figma--v1.png", proficiency: "Production", order: 20 },
        { name: "Illustrator & Photoshop", category: "Tools & Design", iconKey: "palette", imageUrl: "https://img.icons8.com/color/96/adobe-photoshop--v1.png", proficiency: "Tools", order: 21 },
      ],
    });
  }

  const existingEducation = await prisma.education.count();
  if (existingEducation === 0) {
    await prisma.education.createMany({
      data: [
        {
          institution: "University Name (Edit in Admin)",
          degree: "B.Sc. in Computer Science & Engineering",
          period: "2022 — Present",
          location: "Dhaka, Bangladesh",
          grade: "CGPA: 3.80 / 4.00",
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
          institution: "College Name (Edit in Admin)",
          degree: "Higher Secondary Certificate (HSC) — Science",
          period: "2019 — 2021",
          location: "Bangladesh",
          grade: "GPA: 5.00 / 5.00",
          description:
            "Completed higher secondary education in Science with strong foundations in mathematics, physics, and ICT.",
          highlights: [
            "Focused on analytical problem solving, higher mathematics, and introductory programming",
          ],
          coursework: ["Higher Mathematics", "Physics", "Chemistry", "ICT"],
          order: 2,
        },
        {
          institution: "High School Name (Edit in Admin)",
          degree: "Secondary School Certificate (SSC) — Science",
          period: "2017 — 2019",
          location: "Bangladesh",
          grade: "GPA: 5.00 / 5.00",
          description:
            "Built early curiosity in computing, web fundamentals, and logical reasoning.",
          highlights: [
            "Graduated with distinction in Science and Mathematics",
          ],
          coursework: ["Mathematics", "General Science", "Computer Basics"],
          order: 3,
        },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
