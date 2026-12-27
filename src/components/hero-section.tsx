import Link from "next/link";
import { ArrowDown, BookOpen } from "lucide-react";
import Skyline from "./skyline";

export default function HeroSection() {
  return (
    <section id="home" className="hero" aria-labelledby="greeting">
      <Skyline />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="eyebrow" lang="en"><span aria-hidden>&gt;_</span> HELLO, WORLD!</p>
          <h1 id="greeting" lang="en">Wenhao<span aria-hidden>.</span></h1>
          <p className="intro">你好，我是文豪，一名全栈开发者。<br />研究时序推荐，也做学习工具和有趣的应用。</p>
          <div className="hero-links">
            <a className="cta-primary" href="#projects">探索项目 <ArrowDown size={18} /></a>
            <Link prefetch={false} className="cta-quiet" href="/blog"><BookOpen size={17} /> 阅读文章</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
