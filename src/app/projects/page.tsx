import Link from "next/link";
import { ArrowLeft, Github } from "lucide-react";
import { ProjectGrid } from "@/components/projects-section";

const description = "Wenhao 的项目集，收录学习工具、推荐模型、交互应用、视频工作流与计算机科学实验。";
export const metadata = {
  title: "项目", description, alternates: {canonical: "/projects"},
  openGraph: {title:"项目 · Wenhao", description, url:"/projects", images:["/afterglow.jpg"]},
};

export default function ProjectsPage() {
  return (
    <main id="main" className="wrap subpage">
      <Link className="go-home" href="/#projects"><ArrowLeft size={16} /> 返回首页</Link>
      <div className="subhead">
        <div>
          <p>PROJECTS</p>
          <h1>项目<span>.</span></h1>
        </div>
        <a className="go-home" href="https://github.com/wenhaogege66?tab=repositories"><Github size={17} /> GitHub</a>
      </div>
      <ProjectGrid />
    </main>
  );
}
