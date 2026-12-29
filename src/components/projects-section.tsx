import { ArrowUpRight, Github } from "lucide-react";
import Image from "next/image";
import ChapterHead from "./chapter-head";
import MedeoReel from "./medeo-reel";

const projects = [
  {
    name: "学迹 StudyTrace", cover: "study", repo: "studytrace",
    text: "把学习任务拆成几步。计时结束后，沿着时间线回看自己卡在哪里，给下次学习留一条建议。",
  },
  {
    name: "DISCO", cover: "disco", repo: "DISCO",
    text: "下一次会喜欢什么？我的本科毕设用离散扩散模型预测物品的语义编号，在 Yelp 数据上和 DreamRec 做了对比。",
  },
  {
    name: "合拍 Hopa", cover: "hopa", repo: "Hopa_Android",
    text: "周末去哪儿？把预算和时间上的分歧变成小怪兽，和朋友组队答题，一起敲定出行计划。",
  },
  {
    name: "Quantum Composer", cover: "quantum", repo: "Quantum_composer",
    text: "在画布上搭一条量子电路，用布洛赫球观察量子态，再切换到代码视图，对照两种写法。",
  },
  {
    name: "微积分助教", cover: "calculus", repo: "Calculus-plug-in",
    text: "把手写的解题过程传进浏览器，检查公式有没有识别错，再逐步查看 AI 给出的批改建议。",
  },
  {
    name: "分布式 MiniSQL", cover: "minisql", repo: "Distributed-minisql",
    text: "一条查询怎么找到分散在多个节点的数据？这个团队项目探索了数据分片、范围查询和节点故障恢复。",
  },
];

export function MedeoSection({ home=false }: { home?:boolean }) {
  const Heading = home ? "h3" : "h2";
  const Subheading = home ? "h4" : "h3";
  return (
    <section className="feature" id="medeo" aria-labelledby="medeo-title">
      <div className="feature-info feature-summary">
        <p className="role"><span/> ONE2X · 研发实习生 <time>2025.04 — 07</time></p>
        <Heading id="medeo-title">Medeo<span>.</span></Heading>
        <p className="tagline">用对话剪出一条视频</p>
        <p>给 Medeo 一句想法、一张图或一条参考视频，它就能写脚本、生成分镜、完成初剪。想换个镜头、加句字幕，接着聊就行。</p>
      </div>
      <MedeoReel />
      <div className="feature-info feature-work">
        <Subheading className="my-role">我做了什么</Subheading>
        <p>我在北京一生智能科技（ONE2X）参与了 Medeo 早期版本的开发和公测。</p>
        <dl className="contributions">
          <div><dt>后端</dt><dd>为视频处理任务开发后端基础服务。</dd></div>
          <div><dt>AI 工作流</dt><dd>把素材处理、视频生成等步骤串成自动化流程。</dd></div>
          <div><dt>智能体</dt><dd>参与开发剪辑助手，让它能自动执行部分剪辑操作。</dd></div>
        </dl>
        <p className="funding">
          据 <a href="https://finance.sina.com.cn/7x24/2025-12-05/doc-infzuerw8227620.shtml" target="_blank" rel="noopener noreferrer">2025 年 12 月的报道<ArrowUpRight size={13}/></a>，ONE2X 完成 A 轮后，累计融资<strong>接近 2,300 万美元</strong>。
        </p>
        <a className="arrow-link website-link" href="https://www.medeo.app/" target="_blank" rel="noopener noreferrer">访问 Medeo 官网 <ArrowUpRight size={17}/></a>
      </div>
    </section>
  );
}

export function ProjectGrid({ preview=false }: {preview?:boolean}) {
  return (
    <section className="github-block" aria-label="开源项目">
      {preview ? null : <h2>开源项目</h2>}
      <div className="project-grid">
        {(preview ? projects.slice(0,3) : projects).map(project => (
          <a key={project.cover} className="project" href={"https://github.com/wenhaogege66/" + project.repo}
            target="_blank" rel="noopener noreferrer" aria-label={project.name + " · GitHub 仓库"}>
            <div className="project-art">
              <Image src={"/" + project.cover + ".webp"} alt="" width={816} height={336} unoptimized />
            </div>
            <h3>{project.name} <span><Github size={17} /> <ArrowUpRight size={16}/></span></h3>
            <p>{project.text}</p>
          </a>
        ))}
      </div>
    </section>
  );
}

export default function ProjectsSection() {
  return (
    <section id="projects" className="chapter" data-chapter="spider">
      <ChapterHead index={1} />
      <div className="wrap chapter-body">
        <MedeoSection home />
        <ProjectGrid preview />
      </div>
    </section>
  );
}
