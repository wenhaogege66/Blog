import HeroSection from "@/components/hero-section";
import ProjectsSection from "@/components/projects-section";
import AboutSection from "@/components/about-section";
import { LifeSection } from "@/components/life-section";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main id="main">
      <HeroSection />
      <ProjectsSection />
      <AboutSection />
      <LifeSection />
    </main>
  );
}
