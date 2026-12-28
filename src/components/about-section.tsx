"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";
import { useState } from "react";
import SectionTitle from "./section-title";

const languages = [
  { id: "zh-CN", label: "中文" },
  { id: "en", label: "English" },
] as const;

type Language = (typeof languages)[number]["id"];

const honors = [
  {
    year: "2024",
    "zh-CN": ["中国国际大学生创新大赛", "金奖"],
    en: ["China International College Students’ Innovation Competition", "Gold Award"],
  },
  {
    year: "2024",
    "zh-CN": ["华为 HarmonyOS 菁英班", "二等奖学金"],
    en: ["Huawei HarmonyOS Elite Program", "Second-Class Scholarship"],
  },
  {
    year: "2025",
    "zh-CN": ["浙江大学计算机学院", "校园明星"],
    en: ["College of Computer Science and Technology, Zhejiang University", "Campus Star"],
  },
];

function Biography({ language }: { language: Language }) {
  const english = language === "en";
  return (
    <>
      {english ? (
        <>
          <p>I came to <strong>Zhejiang University</strong> in 2022 to study software engineering. After graduating in 2026, I stayed at ZJU to pursue a master’s degree in computer science.</p>
          <p>As an undergraduate, I led the software team at ZJU’s X-Lab. My teammates and I also built Q-Cloud (<span lang="zh-CN">量子云桥</span>), an interactive canvas for designing quantum circuits.</p>
          <p>My journey includes a rewarding internship at <strong>Huawei Technologies</strong> in 2024, where I worked on OpenHarmony’s graphics and testing libraries using ArkTS. I received a second-class scholarship through Huawei’s HarmonyOS Elite Program. In 2025, I spent three months as an R&amp;D intern at <strong>ONE2X</strong>, an AI startup, helping build and beta-test an early version of <strong>Medeo</strong>, a video creation tool.</p>
          <p>Beyond coding, I’m passionate about fitness, anime (especially <i>Cyberpunk: Edgerunners</i>), gaming, investing, and exploring history. There’s a line by Ouyang Xiu that I keep coming back to.</p>
        </>
      ) : (
        <>
          <p>2022 年，我来到<strong>浙江大学</strong>读软件工程。2026 年本科毕业后，我留在浙大继续读计算机硕士。</p>
          <p>本科期间，我在浙大 X-Lab 担任软件团队负责人，也和队友一起做了「量子云桥」。用它就能在一张画布上搭建量子电路。</p>
          <p>2024 年，我在<strong>华为</strong>实习，用 ArkTS 开发和测试 OpenHarmony 的绘图接口，获得了华为 HarmonyOS 菁英班二等奖学金。2025 年，我在 AI 创业公司 <strong>ONE2X</strong> 做了三个月的研发实习生，参与了视频创作工具 <strong>Medeo</strong> 的早期开发和公测。</p>
          <p>合上电脑后，我喜欢健身、打游戏、看动漫，尤其喜欢《赛博朋克：边缘行者》。我也爱翻历史书，对投资很感兴趣。欧阳修有句话，我一直记在心里。</p>
        </>
      )}
      <blockquote>
        <span lang="zh-CN">夫祸患常积于忽微，而智勇多困于所溺。</span>
        {english && <span>Trouble often grows from the little things we overlook. Even the wise and brave can be trapped by what they love.</span>}
        <cite>{english ? "Ouyang Xiu" : "欧阳修《伶官传序》"}</cite>
      </blockquote>
      {english ? (
        <p>My coding philosophy is simple. <strong className="bio-motto">vibe coding is all you need</strong> — letting creativity and intuition guide the development process.</p>
      ) : (
        <p>我的编程哲学很简单。<strong className="bio-motto" lang="en">vibe coding is all you need</strong>，让创意和直觉带路。</p>
      )}
    </>
  );
}

export default function AboutSection() {
  const [language, setLanguage] = useState<Language>("zh-CN");
  const english = language === "en";

  return (
    <section id="about" className="about home-block">
      <div className="wrap">
        <SectionTitle title="关于我" caption="ABOUT ME" href="/experience" label="完整经历" />
        <div className="about-layout" lang={language}>
          <figure className="portrait">
            <Image src="/life/coast.webp" alt={english ? "Wenhao wearing sunglasses on the coast of Zhoushan" : "戴着墨镜站在舟山海边的文豪"} unoptimized width={1080} height={1440} />
            <figcaption>
              <MapPin aria-hidden="true" size={16} />
              <span>{english ? "Zhoushan" : "舟山"}</span>
              <span>{english ? "Junior year" : "大三"}</span>
            </figcaption>
          </figure>
          <div className="bio">
            <div className="bio-header">
              <h3>{english ? <>Hi! I’m <em>Wenhao</em>.</> : <>嗨！我是<em>文豪</em>。</>}</h3>
              <div className="bio-language with-js" role="group" aria-label={english ? "Biography language" : "个人介绍语言"}>
                {languages.map(({ id, label }) => (
                  <button key={id} type="button" lang={id} aria-pressed={language === id}
                    aria-controls="bio-copy bio-honors" onClick={() => setLanguage(id)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div id="bio-copy" className="bio-copy">
              <Biography language={language} />
            </div>
          </div>
        </div>
        <ul className="honors" id="bio-honors" lang={language} aria-label={english ? "Honors and awards" : "奖项与荣誉"}>
          {honors.map(award => (
            <li key={award.en[0]}>
              <time dateTime={award.year}>{award.year}</time>
              <span>{award[language][0]}</span>
              <b>{award[language][1]}</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
