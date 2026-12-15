import { Navbar } from "@/components/Navbar";
import { Preloader } from "@/components/Preloader";
import { HeroBento } from "@/components/HeroBento";
import { AboutSection } from "@/components/AboutSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { EducationSection } from "@/components/EducationSection";
import { StackSection } from "@/components/StackSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { TechLogoSprite } from "@/components/TechLogos";
import { getPortfolioData } from "@/lib/portfolio-data";
import {
  absoluteUrl,
  safeJsonLd,
  SITE_ALTERNATE_NAMES,
  SITE_DEFAULT_TITLE,
  SITE_DESCRIPTION,
  SITE_LEGAL_NAME,
  SITE_NAME,
} from "@/lib/site";

export default async function HomePage() {
  const { profile, navItems, projects, education, skills } =
    await getPortfolioData();
  const featuredProject = projects.find((p) => p.featured) ?? projects[0];

  const sameAs = [
    profile.githubUrl,
    profile.linkedinUrl,
    profile.twitterUrl,
  ].filter((url): url is string => {
    if (!url || url === "#") return false;
    try {
      return new URL(url).pathname.replace(/\/+$/, "").length > 0;
    } catch {
      return false;
    }
  });

  const alumniOf = education
    .filter((edu) => !edu.institution.includes("Edit in Admin"))
    .map((edu) => ({
      "@type": "EducationalOrganization",
      name: edu.institution,
    }));

  const alternateNames = Array.from(
    new Set([...SITE_ALTERNATE_NAMES, profile.name].filter(Boolean))
  );

  const homeUrl = absoluteUrl("/");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": `${homeUrl}#person`,
      name: SITE_NAME,
      givenName: "Md Muhitul Islam",
      familyName: "Shimanto",
      alternateName: alternateNames,
      jobTitle: profile.roleTitle,
      description: SITE_DESCRIPTION,
      url: homeUrl,
      image: absoluteUrl("/images/developer.webp"),
      ...(profile.email ? { email: `mailto:${profile.email}` } : {}),
      address: {
        "@type": "PostalAddress",
        addressCountry: "BD",
      },
      ...(alumniOf.length > 0 ? { alumniOf } : {}),
      sameAs,
      knowsAbout: skills.map((s) => s.name),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${homeUrl}#website`,
      name: `${SITE_NAME} — Portfolio`,
      alternateName: [SITE_LEGAL_NAME, "Muhitul Islam Shimanto", SITE_NAME],
      url: homeUrl,
      description: SITE_DESCRIPTION,
      author: {
        "@id": `${homeUrl}#person`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${homeUrl}#profilepage`,
      url: homeUrl,
      name: SITE_DEFAULT_TITLE,
      description: SITE_DESCRIPTION,
      mainEntity: {
        "@id": `${homeUrl}#person`,
      },
      isPartOf: {
        "@id": `${homeUrl}#website`,
      },
    },
    ...(profile.showProjects && projects.length > 0
      ? [
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `${SITE_NAME} — Featured Projects`,
            itemListElement: projects.map((project, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: project.title,
              url: absoluteUrl(`/projects/${project.slug}`),
            })),
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#0B0B0B]">
      {profile.showPreloader && (
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(sessionStorage.getItem('portfolio_intro_seen')||matchMedia('(prefers-reduced-motion:reduce)').matches){document.documentElement.dataset.skipIntro='1'}}catch(e){}",
          }}
        />
      )}
      <Preloader enabled={profile.showPreloader} />
      <TechLogoSprite />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <Navbar profile={profile} navItems={navItems} />

      <main>
        <HeroBento profile={profile} featuredProject={featuredProject} />

        <AboutSection profile={profile} />

        {profile.showProjects && projects.length > 0 && (
          <ProjectsSection projects={projects} />
        )}

        {education.length > 0 && <EducationSection education={education} />}

        {profile.showStack && skills.length > 0 && (
          <StackSection skills={skills} />
        )}

        {profile.showContact && <ContactSection profile={profile} />}
      </main>

      <Footer
        profile={profile}
        navItems={navItems}
        projects={profile.showProjects ? projects : []}
      />
    </div>
  );
}
