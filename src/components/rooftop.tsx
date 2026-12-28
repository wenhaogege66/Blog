"use client";

import { useEffect, useRef } from "react";
import { renderAir, renderFlight } from "@/lib/flight";

export default function Rooftop({ paused }: { paused: boolean }) {
  const sky = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);

  useEffect(() => {
    const stage = sky.current;
    const canvas = air.current;
    const hero = stage?.closest("section");
    if (!stage || !canvas || !hero) return;

    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, frame = 0, last = 0, progress = 0;
    let mx = 0, my = 0, x = 0, y = 0;
    let inView = true;
    const canRun = () => !paused && inView && !document.hidden;

    function draw() {
      if (!ctx) return;
      const t = clock.current;
      renderAir(ctx,width,height,t,progress,document.documentElement.dataset.theme === "light");
      renderFlight(ctx,width,height,t,progress,x,y);
    }

    function loop(now:number) {
      if (!canRun()) return;
      frame = requestAnimationFrame(loop);
      if (last && now - last < 1000/65) return;
      const dt = Math.min(.05, (now-last) / 1000);
      last = now;
      clock.current += dt;
      const ease = 1 - Math.exp(-dt*5.7);
      x += (mx-x) * ease;
      y += (my-y) * ease;
      stage!.style.setProperty("--pan-x", (x*16 + Math.sin(clock.current*.39)*3).toFixed(2) + "px");
      stage!.style.setProperty("--pan-y", (y*10 + Math.sin(clock.current*.53)*2).toFixed(2) + "px");
      draw();
    }

    const scroll = () => {
      progress = paused ? 0 : Math.max(0,Math.min(1,-hero.getBoundingClientRect().top/Math.max(1,height)));
      hero.style.setProperty("--travel", progress.toFixed(4));
    };
    const resize = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      const ratio = Math.min(1.75,window.devicePixelRatio || 1);
      canvas.width = Math.round(width*ratio);
      canvas.height = Math.round(height*ratio);
      ctx?.setTransform(ratio,0,0,ratio,0,0);
      scroll();
      draw();
    };
    const pointer = (e:PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = 2*e.clientX/width-1;
      my = 2*e.clientY/height-1;
    };
    const reset = () => { mx = my = 0; };
    const play = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (canRun()) frame = requestAnimationFrame(loop);
    };

    const size = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; play(); });
    const color = new MutationObserver(draw);
    size.observe(stage);
    visibility.observe(hero);
    color.observe(document.documentElement,{attributeFilter:["data-theme"]});
    resize();
    if (!paused) {
      hero.addEventListener("pointermove", pointer);
      hero.addEventListener("pointerleave", reset);
      window.addEventListener("scroll",scroll,{passive:true});
      document.addEventListener("visibilitychange", play);
    }
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect(); visibility.disconnect(); color.disconnect();
      window.removeEventListener("scroll",scroll);
      hero.removeEventListener("pointermove", pointer);
      hero.removeEventListener("pointerleave",reset);
      document.removeEventListener("visibilitychange", play);
    };
  }, [paused]);
  return (
    <div ref={sky} className="rooftop" aria-hidden>
      <div className="river" />
      <canvas ref={air} />
      <div className="roof" />
      <div className="shade" />
    </div>
  );
}
