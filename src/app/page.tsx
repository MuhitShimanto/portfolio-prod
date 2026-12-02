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
  SITE_DESCRIPTION,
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
  ].filter((url): url is string => Boolean(url && url !== "#"));

  const homeUrl = absoluteUrl("/");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": `${homeUrl}#person`,
      name: SITE_NAME,
      alternateName: profile.name,
      jobTitle: profile.roleTitle,
      description: SITE_DESCRIPTION,
      url: homeUrl,
      image: absoluteUrl("/images/developer.webp"),
      ...(profile.email ? { email: `mailto:${profile.email}` } : {}),
      address: {
        "@type": "PostalAddress",
        addressCountry: "BD",
      },
      sameAs,
      knowsAbout: skills.map((s) => s.name),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${homeUrl}#website`,
      name: `${SITE_NAME} — Portfolio`,
      url: homeUrl,
      description: SITE_DESCRIPTION,
      author: {
        "@id": `${homeUrl}#person`,
      },
    },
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

      <Footer profile={profile} navItems={navItems} />
    </div>
  );
}
