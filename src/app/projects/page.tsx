import SceneCover from "@/components/scene-cover";
import { MedeoSection, ProjectGrid } from "@/components/projects-section";

const description = "在 ONE2X 参与 AI 视频产品 Medeo 开发与公测的经历，以及学迹、DISCO、合拍等开源项目。";
export const metadata = {
  title: "项目", description, alternates: {canonical: "/projects"},
  openGraph: {title:"项目 · 文豪 Wenhao", description, url:"/projects", images:["/visuals/miles.webp"]},
};

export default function ProjectsPage() {
  return (
    <main id="main" className="projects-page">
      <SceneCover scene="projects" title="项目集" caption="PROJECTS" back="projects" />
      <div className="wrap content-pad">
        <MedeoSection />
        <ProjectGrid />
      </div>
    </main>
  );
}
