"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, Camera, Pause, Play } from "lucide-react";
import { scenes, stillPath } from "@/lib/scenes";
import { useTheme } from "@/contexts/theme-context";
import Wordmark from "./wordmark";
import Flux from "./flux";

export default function HeroSection() {
  const [current,setCurrent] = useState(0);
  const { still, toggleMotion } = useTheme();
  const swipe = useRef<{ x:number; y:number } | null>(null);
  const controls = useRef<HTMLDivElement>(null);
  const active = scenes[current];
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("wenhao-scene");
      const number = scenes.findIndex(s => s.key === saved);
      if (number >= 0) setCurrent(number);
    } catch { /* Anonymous browser sessions may disable storage. */ }
  }, []);
  function prepare(index:number) {
    const scene = scenes[index];
    for (const id of [scene.id,scene.companion,scene.key==="blade" ? "/art/type.webp" : ""]) {
      if (!id) continue;
      const image = new window.Image();
      image.src = id.startsWith("/") ? id : stillPath(id);
      image.decode().catch(()=>{});
    }
  }
  function choose(index:number) {
    setCurrent(index);
    try { sessionStorage.setItem("wenhao-scene",scenes[index].key); } catch {}
  }
  function change(e:KeyboardEvent<HTMLDivElement>) {
    const n = scenes.length;
    const choices: Record<string,number> = { ArrowRight:(current+1)%n, ArrowLeft:(current+n-1)%n, Home:0, End:n-1 };
    if (!(e.key in choices)) return;
    e.preventDefault();
    choose(choices[e.key]);
    controls.current?.querySelectorAll("button")[choices[e.key]]?.focus({preventScroll:true});
  }
  const palette = { "--neon":active.primary, "--beam":active.beam, "--after":active.secondary } as CSSProperties;
  return (
    <section id="home" className="hero" data-scene={active.key} style={palette} aria-labelledby="greeting"
      onTouchStart={e=>{
        const point=e.touches[0];
        const blocked=e.target instanceof Element && e.target.closest("a,button");
        swipe.current=e.touches.length === 1 && !blocked ? {x:point.clientX,y:point.clientY} : null;
      }}
      onTouchCancel={()=>{swipe.current=null;}}
      onTouchEnd={e=>{
        const point=e.changedTouches[0];
        if (swipe.current && point && !e.touches.length) {
          const dx=point.clientX-swipe.current.x;
          if (Math.abs(dx)>Math.max(54,Math.abs(point.clientY-swipe.current.y)*1.6)) {
            choose((current+(dx<0?1:-1)+scenes.length)%scenes.length);
          }
        }
        swipe.current=null;
      }}>
      <div className="hero-art">
        {active.companion && <Image className="environment" alt="" fill priority decoding="sync" unoptimized src={stillPath(active.companion)} />}
        <div className="keyframe" style={{backgroundImage:"url("+stillPath(active.id+"-tile")+")"}}>
          <Image key={active.id} className="hero-still" src={stillPath(active.id)} fill unoptimized decoding="sync"
            priority alt={active.label + " · " + active.description} />
        </div>
        <div className="hero-light" aria-hidden />
      </div>
      <Flux scene={active} paused={still}/>
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="hello"><i aria-hidden="true" />嗨，我是文豪</p>
          <h1 id="greeting"><span className="sr-only">Wenhao</span><Wordmark scene={active.key} /></h1>
          <p className="intro">做自己人生的甲方<span className="caret" aria-hidden="true"/></p>
          <div className="hero-links">
            <a className="cta main-cta" href="#projects">探索项目 <ArrowDownRight size={20} strokeWidth={2.5}/></a>
            <a className="cta hollow-cta" href="#life"><Camera size={19}/> 生活记录</a>
          </div>
        </div>
      </div>
      <div className="wrap hero-floor">
        <a className="scroll-prompt" href="#projects" aria-label="向下滚动到项目"><span className="mouse" aria-hidden="true"/><span lang="en">SCROLL</span></a>
        <div className="scene-controls with-js">
          <div className="scene-label" aria-live="polite" aria-atomic="true">
            <span className="scene-count" aria-hidden="true">0{current+1} <i/> 04</span>
            <a href={active.origin} title="查看官方画面出处" target="_blank" rel="noopener noreferrer">{active.label} <ArrowUpRight size={14} /></a>
          </div>
          <div className="scene-options" ref={controls} role="group" aria-label="切换首页画面" onKeyDown={change}>
            {scenes.map((scene,index) => (
              <button className={"scene-option scene-" + scene.key} key={scene.key} onClick={()=>choose(index)}
                onPointerEnter={()=>prepare(index)} onFocus={()=>prepare(index)}
                type="button" aria-label={scene.label} aria-pressed={index === current} title={scene.label}>
                <Image fill unoptimized loading="eager" decoding="sync" src={stillPath(scene.id+"-tile")} alt="" />
              </button>
            ))}
          </div>
          <button className="pause-fx" type="button" onClick={toggleMotion} aria-label={still?"播放动效":"暂停动效"} title={still?"播放动效":"暂停动效"}>
            {still?<Play size={15} fill="currentColor"/>:<Pause size={15} fill="currentColor"/>}
          </button>
        </div>
      </div>
    </section>
  );
}
