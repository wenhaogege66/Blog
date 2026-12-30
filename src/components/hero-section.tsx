import { ArrowDownRight, Camera } from "lucide-react";
import { SceneCredit } from "./chapter-head";
import Wordmark from "./wordmark";

export default function HeroSection() {
  return (
    <section id="home" className="shot-run" aria-labelledby="greeting" data-chapter="edge">
      <div className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="hello"><i aria-hidden="true" />嗨，我是文豪</p>
            <h1 id="greeting"><span className="sr-only">Wenhao</span><Wordmark /></h1>
            <p className="intro">做自己人生的甲方<span className="caret" aria-hidden="true"/></p>
            <div className="hero-links">
              <a className="cta main-cta" href="#projects">探索项目 <ArrowDownRight size={20} strokeWidth={2.5}/></a>
              <a className="cta hollow-cta" href="#life"><Camera size={19}/> 生活记录</a>
            </div>
          </div>
        </div>
        <div className="wrap hero-floor">
          <a className="scroll-prompt" href="#projects"><span className="mouse" aria-hidden="true"/><span>向下滚动</span></a>
          <SceneCredit index={0}/>
        </div>
      </div>
    </section>
  );
}
