import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

const milestones = [
  ["2026", "DISCO", "时序推荐", "在毕业设计里，用离散扩散模型预测物品的语义 ID，比较不同推荐模型在同一批候选物品上的表现。", "https://github.com/wenhaogege66/DISCO"],
  ["2025", "AI 创业团队", "软件工程实习", "在三个月的实习中参与机器学习模型和 AI 应用开发，接触从数据处理到功能落地的过程。"],
  ["2024", "华为", "HarmonyOS 开发实习", "用 ArkTS 参与基础渲染库的开发，为移动端组件编写测试。"],
  ["2022", "浙江大学", "软件工程", "从算法、数据结构到分布式数据库，也参加了浙大 XLab 的项目实践。"],
];

export default function ExperienceSection() {
  return (
    <main id="main" className="wrap subpage">
      <Link className="go-home" href="/#about"><ArrowLeft size={16} /> 返回首页</Link>
      <div className="subhead">
        <div><p>EXPERIENCE</p><h1>经历<span>.</span></h1></div>
        <Link className="go-home" href="/projects">项目集 <ArrowUpRight size={17} /></Link>
      </div>
      <div className="journey">
        {milestones.map(([year, title, role, details, href]) => (
          <section key={year}>
            <time dateTime={year}>{year}</time>
            <div>
              <h2>{href ? <a href={href}>{title} <ArrowUpRight size={19} /></a> : title}</h2>
              <p className="role">{role}</p>
              <p>{details}</p>
            </div>
          </section>
        ))}
      </div>
      <blockquote>「夫祸患常积于忽微，而智勇多困于所溺。」<cite>欧阳修《伶官传序》</cite></blockquote>
    </main>
  );
}
