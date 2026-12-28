import Image from "next/image";
import { ArrowDownRight, Camera, ChevronsDown } from "lucide-react";
import Skyline from "./skyline";

export default function HeroSection() {
  return (
    <section id="home" className="hero" aria-labelledby="greeting">
      <Skyline />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="hello"><span aria-hidden /><span>嗨，我是文豪</span></p>
          <h1 id="greeting">
            <Image width={1344} height={448} src="/art/type.webp" unoptimized priority alt="Wenhao" />
          </h1>
          <p className="intro">浙大计算机研究生，兼职给自己当甲方。</p>
          <div className="hero-links">
            <a className="cta main-cta" href="#projects">探索项目 <ArrowDownRight size={20} strokeWidth={2.3}/></a>
            <a className="cta hollow-cta" href="#life"><Camera size={19}/> 生活记录</a>
          </div>
        </div>
      </div>
      <div className="wrap scroll-box">
        <a className="scroll-prompt" href="#projects" aria-label="向下滚动到项目">
          <ChevronsDown size={21}/><span lang="en">SCROLL</span>
        </a>
      </div>
    </section>
  );
}
