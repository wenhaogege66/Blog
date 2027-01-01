"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { useTheme } from "@/contexts/theme-context";
import { locateChapter, readingShade, seamFor, type ChapterMarker } from "@/lib/chapters";
import { scenes, stillPath } from "@/lib/scenes";
import { attachLights } from "@/lib/scene-lights";
import { createClipPlayer } from "@/lib/clip-player";
import { sampleShot, type Shot } from "@/lib/scroll-film";
import { useClips } from "./clip-library";

export default function StoryStage() {
  const stage = useRef<HTMLDivElement>(null);
  const {still} = useTheme();
  const {clips}=useClips();
  const selected=useRef(clips);
  const paused = useRef(still);
  const change = useRef<()=>void>(()=>{});

  useLayoutEffect(() => {
    paused.current=still;
    selected.current=clips;
    change.current();
  },[still,clips]);

  useLayoutEffect(() => {
    const screen=stage.current;
    const root=screen?.parentElement;
    if(!screen || !root) return;
    const panels=Array.from(root.querySelectorAll<HTMLElement>("[data-chapter]"));
    const plates=Array.from(screen.querySelectorAll<HTMLElement>(".plate"));
    const runs=panels.map(p=>p.matches(".shot-run")?p:p.querySelector<HTMLElement>(".shot-run")!);
    const players=plates.map(p=>createClipPlayer(p,p.querySelector("video")!,()=>{
      lastY=-1;
      schedule();
    }));
    const connection=(navigator as Navigator&{connection?:{saveData?:boolean;effectiveType?:string}}).connection;
    const conserve=()=>connection?.saveData||connection?.effectiveType?.includes("2g");
    const prime=()=>{if(!conserve()&&!document.hidden)players[0].warm();};
    window.addEventListener("wheel",prime,{passive:true,once:true});
    window.addEventListener("touchmove",prime,{passive:true,once:true});
    const view=new URLSearchParams(location.search).get("view");
    const allowCinema=view!=="still";
    if (allowCinema && document.documentElement.dataset.reel) {
      root.dataset.cinema=document.documentElement.dataset.reel;
      // Only resolve fresh inbound links. The browser retains scroll restoration
      // on reload/back and the in-page links retain their own smooth scrolling.
      const nav=performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming|undefined;
      const target=location.hash && document.getElementById(location.hash.slice(1));
      if (target && nav?.type==="navigate" && root.contains(target)) {
        target.scrollIntoView({behavior:"instant",block:"start"});
      }
    }
    delete document.documentElement.dataset.reel;
    const floor=panels[0].querySelector<HTMLElement>(".hero-floor")!;
    const frontier=screen.querySelector<SVGSVGElement>(".frontier")!;
    const stroke=screen.querySelector<SVGPolylineElement>("#cut-line")!;
    const trim=screen.querySelector<SVGPathElement>(".cut-trim")!;
    const canvas=screen.querySelector("canvas")!;
    const lights=attachLights(canvas,panels[0]);
    let height=0, width=0, pending=0, needsMeasurement=true;
    let markers:ChapterMarker[]=[];
    let shots:Shot[]=[];
    let lastActive=-1;
    let lastY=-1;
    const render=() => {
      pending=0;
      const stop=paused.current;
      if (allowCinema && !stop && !root.dataset.cinema) {
        root.dataset.cinema=view==="film"||view==="art"?view:"pv";
        needsMeasurement=true;
      }
      const cinema=!!root.dataset.cinema;
      const y=Math.max(0,window.scrollY);
      if(needsMeasurement) {
        width=screen.clientWidth;
        height=Math.max(1,screen.clientHeight);
        const scroll=window.scrollY;
        markers=panels.map((section,i) => ({
          top:section.getBoundingClientRect().top + scroll,
          content:i ? section.querySelector(".chapter-body")!.getBoundingClientRect().top + scroll : Infinity,
        }));
        shots=runs.map((run,i)=>({
          top:markers[i].top,first:i===0,
          end:markers[i+1]?.top??document.documentElement.scrollHeight-height,
          hold:cinema?Math.max(0,run.getBoundingClientRect().height-run.firstElementChild!.getBoundingClientRect().height):0,
        }));
        lights.resize(width,height);
        needsMeasurement=false;
      } else if (lastY===y) return;
      lastY=y;
      // Native anchor navigation rounds scroll offsets to device pixels.
      // Avoid fetching a whole previous movie behind a subpixel strip.
      const seamY=markers.find(m=>Math.abs(m.top-y)<1.01)?.top??y;
      const {base,active,reveal}=locateChapter(markers,seamY,height);
      const focus=sampleShot(shots[active],y,height,selected.current[active]);
      const entering=reveal>0;
      const seam=entering && !stop ? seamFor(scenes[base+1].key,reveal,width/height) : null;
      if(lastActive!==active) {
        root.dataset.scene=scenes[active].key;
        lastActive=active;
      }
      const passedIntro=!stop && y>shots[0].hold+height*.125;
      if(floor.inert!==passedIntro) floor.inert=passedIntro;
      plates.forEach((plate,i)=>{
        const incoming=i===base+1&&entering;
        const shown=i===base||incoming;
        const layer=shown?"shown":i===base+1?"soon":"off";
        if (plate.dataset.layer!==layer) plate.dataset.layer=layer;
        const frame=i===active?focus:sampleShot(shots[i],y,height,selected.current[i]);
        const warm=i===base+1 && !conserve() && players[base].buffered() &&
          y>markers[base].top+1 && markers[i].top-y<height*1.78;
        const exposed=incoming || (shown && reveal<.99);
        players[i].seek(selected.current[i],frame.progress,exposed,warm,stop||!cinema);
        if(!shown) return;
        if(cinema&&!stop) panels[i].style.setProperty("--clip",frame.progress.toFixed(5));
        plate.style.clipPath=incoming?(seam?.clip ?? "inset("+((1-reveal)*100)+"% 0 0 0)"):"none";
        const shade=readingShade(markers[i],y,height);
        plate.style.setProperty("--shade",shade.toFixed(3));
        const top=-frame.screen;
        // A poster enters with its section and then pins under the copy.
        // Use page layout coordinates so its edges stay aligned on touch scroll.
        const offset=Math.max(-1,Math.min(1,top));
        plate.style.setProperty("--page-y",(offset*100).toFixed(3)+"%");
        panels[i].style.setProperty("--arrival",Math.max(-.65,offset).toFixed(4));
      });
      if(seam) {
        frontier.style.visibility="visible";
        const key=scenes[base+1].key;
        if (frontier.dataset.cut!==key) {
          frontier.dataset.cut=key;
          trim.setAttribute("d",seam.trim);
        }
        trim.setAttribute("transform",seam.transform);
        stroke.setAttribute("points",seam.line);
        frontier.style.opacity=String(Math.min(1,reveal*12,(1-reveal)*12));
      } else {
        frontier.style.visibility="hidden";
      }
      // Keep the 3D highlights on the same side of the seam as their scene.
      screen.style.setProperty("--cut",seam ? (active===base?seam.above:seam.clip) : "none");
      const dim=readingShade(markers[active],y,height);
      const strength=(1-dim)*(1-Math.pow(Math.sin(reveal*Math.PI),6));
      lights.seek(scenes[active],focus.screen,strength,stop,cinema?focus.progress:undefined);
      if (!root.dataset.ready) root.dataset.ready="true";
    };
    const schedule=()=>{if(!pending) pending=requestAnimationFrame(render);};
    const recalculate=()=>{needsMeasurement=true;schedule();};
    const geometry=new ResizeObserver(recalculate);
    geometry.observe(screen);
    geometry.observe(document.body);
    panels.forEach(panel=>{
      geometry.observe(panel);
      const title=panel.querySelector(".chapter-head");
      if(title) geometry.observe(title);
    });
    change.current=()=>{
      cancelAnimationFrame(pending);
      lastY=-1;
      render();
    };
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",recalculate);
    window.addEventListener("pageshow",recalculate);
    render();
    return ()=>{
      change.current=()=>{};
      geometry.disconnect();
      cancelAnimationFrame(pending);
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",recalculate);
      window.removeEventListener("pageshow",recalculate);
      window.removeEventListener("wheel",prime);
      window.removeEventListener("touchmove",prime);
      lights.dispose();
      players.forEach(player=>player.dispose());
      floor.inert=false;
      delete root.dataset.cinema;
      delete root.dataset.ready;
      delete root.dataset.scene;
    };
  },[]);
  return (
    <div ref={stage} className="story-stage" aria-hidden="true">
      {scenes.map(scene=>(
        <div key={scene.key} data-world={scene.key} className="plate">
          <div className="hero-art">
            {scene.companion && <Image className="environment" alt="" fill unoptimized src={stillPath(scene.companion)} />}
            <div className="film-cover" />
            <video className="shot-film" muted playsInline preload="none" disablePictureInPicture
              disableRemotePlayback aria-hidden="true" tabIndex={-1} />
            <div className="keyframe" style={{backgroundImage:"url("+stillPath(scene.id+"-tile")+")"}}>
              <Image className="hero-still" src={stillPath(scene.id)} fill unoptimized alt=""/>
            </div>
            <div className="hero-light"/>
            <div className="chapter-veil"/>
          </div>
        </div>
      ))}
      <canvas className="flux"/>
      <svg className="frontier" viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none" focusable="false">
        <defs><polyline id="cut-line" vectorEffect="non-scaling-stroke"/></defs>
        <path className="cut-trim"/>
        <use href="#cut-line" className="cut-shadow"/>
        <use href="#cut-line" className="cut-flash"/>
        <use href="#cut-line" className="cut-filament"/>
        <use href="#cut-line" className="cut-dust"/>
      </svg>
      <div className="sequence-index">
        {scenes.map((s,i)=><span key={s.key} data-step={s.key}>0{i+1}</span>)}
      </div>
    </div>
  );
}
