import HeroSection from "@/components/hero-section";
import ProjectsSection from "@/components/projects-section";
import BlogSection from "@/components/blog-section";
import AboutSection from "@/components/about-section";
import { getRecentPosts } from "@/lib/blog";

export const metadata = { alternates: {canonical: "/"} };

export default function Home() {
  return (
    <main id="main">
      <HeroSection />
      <ProjectsSection />
      <BlogSection posts={getRecentPosts(4)} />
      <AboutSection />
    </main>
  );
}
