import { IntroProvider } from "@/components/IntroContext";
import { Preloader } from "@/components/Preloader";
import { Navbar } from "@/components/Navbar";
import { HeroBento } from "@/components/HeroBento";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { StackSection } from "@/components/StackSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { getPortfolioData } from "@/lib/portfolio-data";

export default async function HomePage() {
  const { profile, navItems, projects, experiences, skills } = await getPortfolioData();
  const featuredProject = projects.find((p) => p.featured) ?? projects[0];

  return (
    <IntroProvider preloaderEnabled={profile.showPreloader}>
      <div className="min-h-screen bg-[#F5F0E6] text-[#0B0B0B]">
        <Preloader enabled={profile.showPreloader} />
        <Navbar profile={profile} navItems={navItems} />

        <main>
          <HeroBento profile={profile} featuredProject={featuredProject} />

          {profile.showProjects && projects.length > 0 && (
            <ProjectsSection projects={projects} />
          )}

          {profile.showExperience && experiences.length > 0 && (
            <ExperienceSection experiences={experiences} />
          )}

          {profile.showStack && skills.length > 0 && <StackSection skills={skills} />}

          {profile.showContact && <ContactSection profile={profile} />}
        </main>

        <Footer profile={profile} navItems={navItems} />
      </div>
    </IntroProvider>
  );
}
