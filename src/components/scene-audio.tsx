"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Scrubbing never drives the audio clock. One user-activated player follows
// chapter boundaries, so even a rapid jump cannot leave two scores playing.
export default function SceneAudio({tracks}:{tracks:Record<string,string>}) {
  const [available,setAvailable]=useState(false);
  const [enabled,setEnabled]=useState(false);
  const [failed,setFailed]=useState(false);
  const toggle=useRef(()=>{});

  useEffect(()=>{
    const story=document.querySelector<HTMLElement>(".story");
    if(!story)return;
    const audio=new Audio();
    audio.preload="none";
    audio.loop=true;
    let on=false, current="", generation=0, animation=0;
    const resume=new Map<string,number>();
    const level=.35;

    function pause() {
      generation++;
      cancelAnimationFrame(animation);
      audio.pause();
      if(current && audio.readyState>=1) resume.set(current,audio.currentTime);
    }
    function fade(to:number,duration:number,finish?:()=>void) {
      cancelAnimationFrame(animation);
      const start=performance.now(),from=audio.volume;
      const frame=(now:number)=>{
        const t=Math.max(0,Math.min(1,(now-start)/duration));
        audio.volume=from+(to-from)*t;
        if(t<1) animation=requestAnimationFrame(frame);
        else finish?.();
      };
      animation=requestAnimationFrame(frame);
    }
    function play(src:string) {
      pause();
      const serial=generation;
      if(src!==current) {
        current=src;
        audio.src=src;
        audio.currentTime=resume.get(src)??0;
      }
      audio.volume=0;
      audio.play().then(()=>{
        if(serial===generation)fade(level,350);
      }).catch(()=>{
        if(serial!==generation)return;
        on=false;
        current="";
        audio.removeAttribute("src");
        setEnabled(false);
        setFailed(true);
      });
    }

    const sync=()=>{
      cancelAnimationFrame(animation);
      const {scene,cinema}=story.dataset;
      const active=scene && cinema==="pv" ? tracks[scene] : undefined;
      const replaced=active && story.querySelector('[data-world="'+scene+'"][data-local]');
      const src=replaced||document.documentElement.dataset.still==="true"?undefined:active;
      setAvailable(!!src);
      if(!src||!on||document.hidden) {
        pause();
        return;
      }
      if(audio.paused)play(src);
      else if(src!==current) {
        // A pending play() for a previous chapter cannot start another fade.
        generation++;
        fade(0,160,()=>play(src));
      } else if(audio.volume<level)fade(level,240);
    };

    // The first play() is called directly in a click, including on iOS.
    toggle.current=()=>{
      on=!on;
      setEnabled(on);
      setFailed(false);
      sync();
    };
    const observer=new MutationObserver(sync);
    observer.observe(story,{attributes:true,subtree:true,attributeFilter:["data-cinema","data-scene","data-local"]});
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-still"]});
    document.addEventListener("visibilitychange",sync);
    window.addEventListener("pagehide",pause);
    window.addEventListener("pageshow",sync);
    sync();
    return ()=>{
      observer.disconnect();
      document.removeEventListener("visibilitychange",sync);
      window.removeEventListener("pagehide",pause);
      window.removeEventListener("pageshow",sync);
      pause();
      audio.removeAttribute("src");
      audio.load();
      toggle.current=()=>{};
    };
  },[tracks]);

  if(!available)return null;
  const label=failed?"配乐未能播放，点击重试":enabled?"关闭背景音乐":"开启背景音乐";
  return <button className="icon-btn scene-audio with-js" type="button" aria-pressed={enabled}
    aria-label={label} title={label} onClick={()=>toggle.current()}>
    {enabled?<Volume2 size={20}/>:<VolumeX size={20}/>}
  </button>;
}
