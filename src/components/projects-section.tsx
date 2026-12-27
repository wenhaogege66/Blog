import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import SectionTitle from "./section-title";

const github = "https://github.com/wenhaogege66/";

const projects = [
  {
    name: "学迹 StudyTrace", cover: "study",
    url: github + "studytrace",
    text: "把学习任务拆成几步，计时结束后，沿着时间线回看卡住的地方，给下次学习留一条建议。",
    stack: ["Next.js", "MediaPipe", "Supabase"],
  },
  {
    name: "DISCO", cover: "disco",
    url: github + "DISCO",
    text: "下一次会喜欢什么？用离散扩散模型生成物品的语义 ID，在 Yelp 数据上和 DreamRec 做初步对比。",
    stack: ["Python", "PyTorch", "时序推荐"],
  },
  {
    name: "合拍 Hopa", cover: "hopa",
    url: github + "Hopa_Android",
    text: "周末去哪儿？把预算和时间上的分歧变成小怪兽，和朋友组队答题，一起敲定出行计划。",
    stack: ["Ionic React", "Capacitor", "Phaser"],
  },
  {
    name: "Medeo", cover: "video",
    url: "https://www.medeo.app/",
    text: "一款用 AI 生成和编辑视频的工具。我参与了后端基础设施、视频处理工作流和智能体的开发。",
    stack: ["AI Agent", "视频处理", "工作流"],
  },
  {
    name: "Quantum Composer", cover: "quantum",
    url: github + "Quantum_composer",
    text: "在画布上搭一条量子电路，用布洛赫球观察量子态，再切换到代码视图，对照 Qiskit 和 Cirq 的写法。",
    stack: ["Next.js", "D3", "Three.js"],
  },
  {
    name: "微积分助教", cover: "calculus",
    url: github + "Calculus-plug-in",
    text: "在浏览器里上传手写解题过程，核对识别出的公式，再逐步查看 AI 的批改反馈。",
    stack: ["Chrome 扩展", "公式识别"],
  },
  {
    name: "分布式 MiniSQL", cover: "minisql",
    url: github + "Distributed-minisql",
    text: "一条 SQL 怎么查到分散在多个节点的数据？这个团队项目探索了哈希分片、范围查询和节点故障恢复。",
    stack: ["Java", "ZooKeeper", "RMI"],
  },
];

export function ProjectGrid({ featured = false }: { featured?: boolean }) {
  const Heading = featured ? "h3" : "h2";
  return (
    <div className="project-grid">
      {(featured ? projects.slice(0, 3) : projects).map(project => (
        <a key={project.cover} className="project" href={project.url} target="_blank" rel="noopener noreferrer">
          <div className="project-art">
            <Image src={"/" + project.cover + ".webp"} alt="" width={816} height={336} unoptimized />
          </div>
          <div className="project-info">
            <Heading className="project-name">{project.name} <ArrowUpRight size={21} aria-hidden /></Heading>
            <p>{project.text}</p>
            <ul aria-label="技术与方向">
              {project.stack.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </a>
      ))}
    </div>
  );
}

export default function ProjectsSection() {
  return (
    <section id="projects" className="wrap home-block">
      <SectionTitle title="精选项目" caption="SELECTED WORK" href="/projects" label="全部项目" />
      <ProjectGrid featured />
    </section>
  );
}
