"use client";

import { useEffect, useRef } from "react";
import { createField } from "@/lib/field";
import type { Scene } from "@/lib/scenes";

export default function Flux({scene,paused}:{scene:Scene; paused:boolean}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef({scene,paused});
  const refresh = useRef<() => void>(()=>{});

  useEffect(() => {
    settings.current={scene,paused};
    refresh.current();
  },[scene,paused]);

  useEffect(() => {
    const surface=canvas.current;
    const hero=surface?.parentElement;
    if(!surface || !hero) return;
    const element=hero;
    let painter=createField(surface);
    let job=0, last=0, time=0, travel=0, visible=true;
    let x=0, y=0, destX=0, destY=0;
    function draw() {
      const {key:scene,beam,secondary:after}=settings.current.scene;
      painter?.draw({x,y,scroll:travel,time,scene,beam,after});
    }
    function measure() {
      if(!surface) return;
      const pixelRatio=Math.min(devicePixelRatio||1,1.6);
      surface.width=Math.round(surface.clientWidth*pixelRatio);
      surface.height=Math.round(surface.clientHeight*pixelRatio);
      scroll();
      draw();
    }
    function scroll() {
      if(!visible) return;
      const rect=element.getBoundingClientRect();
      const next=settings.current.paused ? 0 : Math.max(0,Math.min(1,-rect.y/Math.max(1,rect.height)));
      if (travel===next) return;
      travel=next;
      element.style.setProperty("--travel",travel.toFixed(4));
    }
    function move(e:PointerEvent) {
      if(settings.current.paused) return;
      const rect=element.getBoundingClientRect();
      destX=2*(e.clientX-rect.x)/rect.width-1;
      destY=2*(e.clientY-rect.y)/rect.height-1;
    }
    function reset() { destX=destY=0; }
    function tick(now:number) {
      job=requestAnimationFrame(tick);
      if(last && now-last<15) return;
      const dt=last?Math.min(.06,(now-last)/1000):.016;
      last=now;
      time+=dt;
      const k=1-Math.exp(-dt*5.4);
      x+=(destX-x)*k;
      y+=(destY-y)*k;
      if (Math.abs(x-destX)+Math.abs(y-destY)>.0001) {
        element.style.setProperty("--drift-x",(x*12).toFixed(2)+"px");
        element.style.setProperty("--drift-y",(y*9).toFixed(2)+"px");
      }
      draw();
    }
    function update() {
      cancelAnimationFrame(job);
      last=0;
      if(!visible || document.hidden) return;
      scroll();
      draw();
      if(!settings.current.paused) job=requestAnimationFrame(tick);
    }
    const restore=() => { painter?.destroy(); painter=createField(surface); update(); };
    const stop=(e:Event) => { e.preventDefault(); cancelAnimationFrame(job); };
    const size=new ResizeObserver(measure);
    const inView=new IntersectionObserver(([e])=>{visible=e.isIntersecting;update();});
    size.observe(element);
    inView.observe(element);
    refresh.current=update;
    element.addEventListener("pointermove",move,{passive:true});
    element.addEventListener("pointerleave",reset);
    surface.addEventListener("webglcontextrestored",restore);
    surface.addEventListener("webglcontextlost",stop);
    window.addEventListener("scroll",scroll,{passive:true});
    document.addEventListener("visibilitychange",update);
    measure();
    update();
    return ()=>{
      cancelAnimationFrame(job);
      refresh.current=()=>{};
      painter?.destroy();
      size.disconnect();
      inView.disconnect();
      element.removeEventListener("pointermove",move);
      element.removeEventListener("pointerleave",reset);
      surface.removeEventListener("webglcontextrestored",restore);
      surface.removeEventListener("webglcontextlost",stop);
      window.removeEventListener("scroll",scroll);
      document.removeEventListener("visibilitychange",update);
    };
  },[]);
  return <canvas ref={canvas} className="flux" aria-hidden="true" />;
}
