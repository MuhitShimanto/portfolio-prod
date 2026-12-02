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
    update: {
      githubUrl: "https://github.com/MuhitShimanto",
    },
    create: {
      id: "default",
      name: "Muhit",
      roleTitle: "Full-Stack Engineer",
      headline: "Building fast, tactile software for the modern web.",
      subheadline:
        "Full-stack software engineer crafting low-latency SaaS platforms, intelligent LLM workflows, and crisp interactive interfaces with Next.js, TypeScript, Node.js, and PostgreSQL.",
      availabilityBadge: "Available for Q2/Q3 roles & select SaaS builds",
      bio: "I design and ship ==production-ready web products== and ==AI-powered features== end to end—combining ==fast Next.js interfaces== with ==resilient PostgreSQL backends==, auth, and payments.",
      location: "Remote · GMT+6",
      email: seedEmail,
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
  });

  const existingNav = await prisma.navItem.count();
  if (existingNav === 0) {
    await prisma.navItem.createMany({
      data: [
        { label: "About", href: "#about", visible: true, isExternal: false, order: 0 },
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
    const hasAboutNav = await prisma.navItem.findFirst({ where: { href: "#about" } });
    if (!hasAboutNav) {
      await prisma.navItem.create({
        data: { label: "About", href: "#about", visible: true, isExternal: false, order: 0 },
      });
    }
  }

  await prisma.project.deleteMany({
    where: {
      slug: {
        in: [
          "pulse-telemetry-saas",
          "monolith-design-system",
          "relay-billing-engine",
          "pxl-grid-cli",
        ],
      },
    },
  });

  const projects = [
    {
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
  ];

  for (const proj of projects) {
    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: proj,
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
        { name: "TypeScript", category: "Languages", iconKey: "code", imageUrl: null, proficiency: "Core", order: 1 },
        { name: "JavaScript", category: "Languages", iconKey: "code", imageUrl: null, proficiency: "Core", order: 2 },
        { name: "Java", category: "Languages", iconKey: "code", imageUrl: null, proficiency: "Production", order: 3 },
        { name: "Python", category: "Languages", iconKey: "terminal", imageUrl: null, proficiency: "Production", order: 4 },
        { name: "Next.js", category: "Frontend", iconKey: "layers", imageUrl: null, proficiency: "Core", order: 5 },
        { name: "React.js", category: "Frontend", iconKey: "atom", imageUrl: null, proficiency: "Core", order: 6 },
        { name: "Tailwind CSS", category: "Frontend", iconKey: "palette", imageUrl: null, proficiency: "Core", order: 7 },
        { name: "HTML5 & CSS3", category: "Frontend", iconKey: "layers", imageUrl: null, proficiency: "Core", order: 8 },
        { name: "DaisyUI", category: "Frontend", iconKey: "palette", imageUrl: null, proficiency: "Production", order: 9 },
        { name: "Node.js", category: "Backend & Database", iconKey: "server", imageUrl: null, proficiency: "Core", order: 10 },
        { name: "Express.js", category: "Backend & Database", iconKey: "server", imageUrl: null, proficiency: "Core", order: 11 },
        { name: "PostgreSQL", category: "Backend & Database", iconKey: "database", imageUrl: null, proficiency: "Core", order: 12 },
        { name: "MongoDB", category: "Backend & Database", iconKey: "database", imageUrl: null, proficiency: "Core", order: 13 },
        { name: "MySQL", category: "Backend & Database", iconKey: "database", imageUrl: null, proficiency: "Production", order: 14 },
        { name: "Prisma ORM", category: "Backend & Database", iconKey: "box", imageUrl: null, proficiency: "Core", order: 15 },
        { name: "Git & GitHub", category: "Tools & Design", iconKey: "terminal", imageUrl: null, proficiency: "Core", order: 16 },
        { name: "Firebase", category: "Tools & Design", iconKey: "zap", imageUrl: null, proficiency: "Production", order: 17 },
        { name: "Postman", category: "Tools & Design", iconKey: "server", imageUrl: null, proficiency: "Production", order: 18 },
        { name: "Vercel & Netlify", category: "Tools & Design", iconKey: "sparkles", imageUrl: null, proficiency: "Production", order: 19 },
        { name: "Figma", category: "Tools & Design", iconKey: "grid", imageUrl: null, proficiency: "Production", order: 20 },
        { name: "Illustrator & Photoshop", category: "Tools & Design", iconKey: "palette", imageUrl: null, proficiency: "Tools", order: 21 },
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
