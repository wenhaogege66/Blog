import StoryStage from "@/components/story-stage";
import { ClipLibrary } from "@/components/clip-library";
import HeroSection from "@/components/hero-section";
import ProjectsSection from "@/components/projects-section";
import Hobbies from "@/components/hobbies";
import AboutSection from "@/components/about-section";
import { LifeSection } from "@/components/life-section";

export const metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <ClipLibrary>
      <main id="main" className="story">
        <StoryStage />
        <HeroSection />
        <ProjectsSection />
        <AboutSection />
        <Hobbies />
        <LifeSection />
      </main>
    </ClipLibrary>
  );
}
