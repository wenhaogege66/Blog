"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/contexts/theme-context";

// The native cursor stays in place. A separate light follows it only on a
// fine pointer and sleeps as soon as it has caught up.
export default function PointerLight() {
  const marker = useRef<HTMLDivElement>(null);
  const { still } = useTheme();
  useEffect(() => {
    const ring = marker.current;
    if (still || !ring) return;
    const fine = matchMedia("(any-hover:hover) and (any-pointer:fine)");
    const element = ring;
    let x=0, y=0, tx=0, ty=0, frame=0, visible=false;
    function update() {
      frame=0;
      x+=(tx-x)*.26;
      y+=(ty-y)*.26;
      element.style.transform="translate3d("+x.toFixed(2)+"px,"+y.toFixed(2)+"px,0)";
      if (Math.abs(tx-x)+Math.abs(ty-y)>.4) frame=requestAnimationFrame(update);
    }
    function hide() {
      visible=false;
      element.hidden=true;
      cancelAnimationFrame(frame);
      frame=0;
    }
    function move(event:PointerEvent) {
      if (!fine.matches || event.pointerType!=="mouse" || !(event.target instanceof Element)
        || event.target.closest("dialog")) { hide(); return; }
      const target=event.target;
      tx=event.clientX;
      ty=event.clientY;
      if (!visible) {
        x=tx; y=ty;
        visible=true;
        element.hidden=false;
      }
      element.classList.toggle("tracking-link",!!target.closest("a,button,summary"));
      if (!frame) frame=requestAnimationFrame(update);
    }
    function flash(event:PointerEvent) {
      if(!visible || event.button!==0 || event.pointerType!=="mouse") return;
      const burst=document.createElement("span");
      burst.className="ring-signal";
      element.parentElement?.appendChild(burst);
      burst.style.left=event.clientX+"px";
      burst.style.top=event.clientY+"px";
      const wave=burst.animate([{transform:"scale(.25)",opacity:.94},{transform:"scale(3.8)",opacity:0}],
        {duration:420,easing:"cubic-bezier(.12,.54,.19,.86)"});
      wave.onfinish=wave.oncancel=()=>burst.remove();
    }
    document.addEventListener("pointermove",move,{passive:true});
    document.addEventListener("pointerdown",flash,{passive:true});
    document.addEventListener("pointerleave",hide);
    window.addEventListener("blur",hide);
    return ()=>{
      hide();
      document.removeEventListener("pointermove",move);
      document.removeEventListener("pointerdown",flash);
      document.removeEventListener("pointerleave",hide);
      window.removeEventListener("blur",hide);
    };
  },[still]);
  return <div aria-hidden className="pointer-light"><div ref={marker} hidden className="pointer-ring"/></div>;
}
