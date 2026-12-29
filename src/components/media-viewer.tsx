"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState, type TouchEvent } from "react";

export type Frame = {
  src: string;
  thumb?: string;
  // A window on a contact sheet, in source pixels. Keep one cached sheet
  // for the thumbnails, the selected cover and the full-screen view.
  region?: readonly [width:number,height:number,x:number,y:number,w:number,h:number];
  alt: string;
  title: string;
  caption: string;
};

export function Artwork({item, fit="cover", eager=false, className}: {
  item:Frame; fit?:"contain"|"cover"; eager?:boolean; className?:string;
}) {
  const common = {src:item.src, alt:item.alt, unoptimized:true, className, loading:eager?"eager" as const:"lazy" as const};
  if (!item.region) return <Image {...common} alt={item.alt} fill />;
  const [width,height,x,y,w,h]=item.region;
  return (
    <span className="sheet-window">
      <span style={{aspectRatio:w+"/"+h, width:(fit==="cover"?"max":"min")+"(100%, "+(100*w/h)+"cqh)"}}>
        <Image {...common} alt={item.alt} width={width} height={height} style={{
          width:(100*width/w)+"%", height:(100*height/h)+"%",
          left:(-100*x/w)+"%", top:(-100*y/h)+"%",
        }} />
      </span>
    </span>
  );
}

export function useViewer(length: number, index: number, setIndex: (n:number) => void) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened,setOpened] = useState(false);
  const start = useRef<{x:number;y:number} | null>(null);
  const go = (n:number) => setIndex((n + length) % length);
  const step = (delta:number) => go(index + delta);
  const show = (n:number, trigger:HTMLElement) => {
    // Safari leaves buttons unfocused after a click. A native dialog restores
    // focus to the element that had it when showModal() was called.
    trigger.focus({preventScroll:true});
    go(n);
    setOpened(true);
    dialog.current?.showModal();
  };
  const swipe = {
    onTouchStart(e:TouchEvent) {
      const p = e.touches[0];
      start.current = e.touches.length === 1 ? {x:p.clientX, y:p.clientY} : null;
    },
    onTouchEnd(e:TouchEvent) {
      const p = e.changedTouches[0];
      if (start.current && p && e.touches.length === 0) {
        const dx = p.clientX - start.current.x;
        if (Math.abs(dx) > Math.max(40,Math.abs(p.clientY-start.current.y)*1.4)) step(dx < 0 ? 1 : -1);
      }
      start.current = null;
    },
    onTouchCancel() {start.current = null;},
  };
  const onClose=()=>{ if(!dialog.current?.open) setOpened(false); };
  return {dialog, opened, onClose, step, show, swipe, index, length};
}

export const two = (n:number) => String(n).padStart(2, "0");

export function MediaViewer({viewer,item,label}:{viewer:ReturnType<typeof useViewer>; item: Frame; label:string}) {
  const { dialog, opened, onClose, index, length, step, swipe } = viewer;
  return (
    <dialog ref={dialog} className="viewer" aria-label={label} onClose={onClose}
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}
      onKeyDown={e => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }
      }}>
      <div className="viewer-bar">
        <span>{two(index+1)} <i>/</i> {two(length)}</span>
        <button type="button" aria-label="关闭大图" onClick={() => dialog.current?.close()}><X/></button>
      </div>
      <figure {...swipe}>
        <div className="viewer-image" style={item.thumb ? {backgroundImage:"url("+item.thumb+")"} : undefined}>
          {/* Start the full-size request on open without waiting for a lazy
              observer to notice the previously hidden native dialog. */}
          {opened && <Artwork item={item} fit="contain" eager />}
        </div>
        <figcaption aria-live="polite" aria-atomic="true">
          <strong>{item.title}</strong>
          <span>{item.caption}</span>
        </figcaption>
      </figure>
      {length > 1 && <>
        <button className="viewer-prev" onClick={() => step(-1)} aria-label="上一张"><ChevronLeft /></button>
        <button className="viewer-next" onClick={() => step(1)} aria-label="下一张"><ChevronRight /></button>
      </>}
    </dialog>
  );
}
