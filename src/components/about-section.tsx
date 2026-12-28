import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SectionTitle from "./section-title";

const screenings = [
  { title:"赛博朋克：边缘行者", subtitle:"第一季", art:"rooftop", href:"/#home", location:"首页" },
  { title:"蜘蛛侠", subtitle:"平行宇宙 / 纵横宇宙", art:"projects", href:"/projects", location:"项目" },
  { title:"进击的巨人", subtitle:"", art:"experience", href:"/experience", location:"经历" },
  { title:"鬼灭之刃", subtitle:"", art:"life", href:"/life", location:"生活" },
];

function FilmShelf() {
  return (
    <section className="film-shelf" aria-labelledby="favorites">
      <h3 id="favorites">我的动画片单</h3>
      <div className="panels">
        {screenings.map(({title,subtitle,art,href,location}) => (
          <Link href={href} prefetch={false} key={art} className={"panel panel-"+art}>
            <Image src={"/art/thumb/"+art+".webp"} alt="" fill unoptimized />
            <span className="panel-target">{location} <ArrowUpRight size={16}/></span>
            <div>
              <strong>{title}</strong>
              {subtitle && <small>{subtitle}</small>}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function AboutSection() {
  return (
    <section id="about" className="about home-block">
      <div className="wrap">
        <SectionTitle title="关于我" caption="ABOUT ME" href="/experience" label="完整经历" />
        <div className="about-layout">
          <figure className="portrait">
            <Image src="/life/coast.webp" alt="戴着墨镜站在舟山海边的文豪" unoptimized width={1080} height={1440} />
            <figcaption>舟山 · 大三</figcaption>
          </figure>
          <div className="bio">
            <h3>你好，我是文豪。</h3>
            <p>2022 年来浙大读软件工程，2026 年毕业，留在这里继续读计算机研究生。做项目时我喜欢从头跟到尾，拉人组队、写第一版、上台讲给别人听，这几件事我都挺享受。</p>
            <p>本科时，我在浙大 X-Lab 带过软件团队，也带着「量子云桥」去打创赛。两段实习里，我在华为做过鸿蒙图形接口和测试，在 ONE2X 参与了 AI 视频产品 Medeo 的开发。</p>
            <p>我在旧主页写过一句「vibe coding is all you need」。现在 AI 写代码，我提需求，第二天还是我来推翻第一版。</p>
            <p>最近在琢磨世界模型。比如我把水杯放在虚拟世界的桌上，出门转一圈回来，杯子还在吗？</p>
            <p>合上电脑，我去健身、打游戏、看动画，也爱翻历史书、琢磨投资。</p>
            <blockquote>“夫祸患常积于忽微，而智勇多困于所溺。”<cite>欧阳修《伶官传序》</cite></blockquote>
          </div>
        </div>
        <ul className="honors" aria-label="奖项与荣誉">
          <li><time>2024</time><span>中国国际大学生创新大赛</span><b>金奖</b></li>
          <li><time>2024</time><span>华为 HarmonyOS 菁英班</span><b>二等奖学金</b></li>
          <li><time>2025</time><span>浙江大学计算机学院</span><b>校园明星</b></li>
        </ul>
        <FilmShelf />
      </div>
    </section>
  );
}
