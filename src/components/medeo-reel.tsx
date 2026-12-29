"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { Expand, ChevronLeft, ChevronRight } from "lucide-react";
import { MediaViewer, useViewer, two, type Frame } from "./media-viewer";

const frames: Frame[] = [
  {
    title: "官网首屏", src: "/medeo/home.webp", thumb: "/medeo/thumb/home.webp",
    alt: "Medeo 官网展示以玄凤鹦鹉为主角的产品发布短片，以及可替换的创作元素",
    caption: "挑一条喜欢的参考视频，把主角换成自己的素材。",
  },
  {
    title: "输入想法", src: "/medeo/idea.webp", thumb: "/medeo/thumb/idea.webp",
    alt: "Medeo 官网演示如何输入希望拍摄的产品视频设想",
    caption: "说说想拍什么，比如一支光线柔和、带点幽默感的产品短片。",
  },
  {
    title: "生成初剪", src: "/medeo/agent.webp", thumb: "/medeo/thumb/agent.webp",
    alt: "Medeo 演示智能体把足球故事写成脚本、生成三个场景并合成初剪",
    caption: "智能体写脚本、生成场景，再把画面和音乐编成初版。",
  },
  {
    title: "调整镜头", src: "/medeo/edit.webp", thumb: "/medeo/thumb/edit.webp",
    alt: "Medeo 的时间线编辑器和通过对话添加字幕的示例",
    caption: "可以让它补上字幕，也可以自己在时间线上改节奏。",
  },
  {
    title: "导出", src: "/medeo/export.webp", thumb: "/medeo/thumb/export.webp",
    alt: "Medeo 官网演示将足球短片导出为竖屏视频",
    caption: "按发布场景选好横屏或竖屏，导出成片。",
  },
  {
    title: "早期版本", src: "/app.avif", thumb: "/medeo/thumb/early.webp",
    alt: "旧站保留的 Medeo 早期创作界面，可上传文件或添加链接，查看项目和素材库",
    caption: "这是我以前放在个人主页上的截图，留着和现在的界面对照。",
  },
];

export default function MedeoReel() {
  const [index,setIndex] = useState(0);
  const viewer = useViewer(frames.length,index,setIndex);
  const item = frames[index];
  return (
    <div className="reel" role="region" aria-label="Medeo 截图" aria-roledescription="轮播"
      onKeyDown={(e) => {
        if (viewer.dialog.current?.open) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          viewer.step(e.key === "ArrowRight" ? 1 : -1);
        }
      }}>
      <button type="button" className="reel-screen" aria-label={"放大查看" + item.title}
        style={{backgroundImage:"url("+item.thumb+")"}}
        onClick={e => viewer.show(index,e.currentTarget)} {...viewer.swipe}>
        <Image key={item.src} src={item.src} alt={item.alt} fill unoptimized />
        <span><Expand size={16}/></span>
      </button>
      <div className="reel-meta" aria-live="polite" aria-atomic="true">
        <span>{two(index+1)} / {two(frames.length)}</span>
        <b>{item.title}</b>
        <span className="reel-source">{index === frames.length-1 ? "旧站留存" : "medeo.app · 2026.12"}</span>
      </div>
      <p className="reel-caption">{item.caption}</p>
      <div className="reel-track with-js" style={{"--frame":index,"--length":frames.length} as CSSProperties} aria-hidden><i/></div>
      <div className="reel-tools with-js">
        <button className="icon-btn" onClick={() => viewer.step(-1)} aria-label="上一幅截图"><ChevronLeft size={20}/></button>
        <div className="frames">
          {frames.map((frame,n) => (
            <button key={frame.src} onClick={() => setIndex(n)} aria-pressed={index===n} aria-label={frame.title} title={frame.title}>
              <Image fill unoptimized src={frame.thumb ?? frame.src} alt="" />
            </button>
          ))}
        </div>
        <button className="icon-btn" onClick={() => viewer.step(1)} aria-label="下一幅截图"><ChevronRight size={20}/></button>
      </div>
      <MediaViewer label="Medeo 截图大图" viewer={viewer} item={item}/>
    </div>
  );
}
