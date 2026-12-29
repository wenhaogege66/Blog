import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { scenes } from "@/lib/scenes";
import { ClipCue } from "./clip-library";

const twoDigits = (n: number) => String(n).padStart(2, "0");

const chapters = [
  {title:"精选项目", caption:"Selected work", target:"#medeo", action:"看 Medeo", path:"/projects", more:"全部项目"},
  {title:"关于我", caption:"About me", target:"#biography", action:"个人介绍", path:"/experience", more:"完整经历"},
  {title:"生活爱好", caption:"After hours", target:"#interests", action:"我的收藏", path:"/life", more:"打开相册"},
] as const;

export function SceneCredit({index}:{index:number}) {
  const scene = scenes[index];
  return (
    <div className="scene-credit">
      <span aria-hidden="true" className="running-order">{twoDigits(index+1)}
        <span className="splice">{scenes.map((s,i)=><i key={s.key} data-current={i===index} />)}</span>{twoDigits(scenes.length)}
      </span>
      <a className="still-source" href={scene.origin} title="查看画面出处" target="_blank" rel="noopener noreferrer">
        {scene.label}<ArrowUpRight size={13} aria-hidden />
      </a>
      <div className="scene-actions">
        <a className="official-trailer" href={scene.trailer} target="_blank" rel="noopener noreferrer"
          aria-label={`在新窗口查看《${scene.label}》官方预告`} title={`《${scene.label}》官方预告`}>
          <span className="film-title">{scene.label}</span>
          <span>官方预告</span><ArrowUpRight size={14} aria-hidden />
        </a>
        <ClipCue index={index} />
      </div>
    </div>
  );
}

export default function ChapterHead({index}:{index:1|2|3}) {
  const item=chapters[index-1];
  return (
    <div className="shot-run">
      <div className="chapter-head">
        <div className="wrap chapter-interior">
          <div className="chapter-words">
            <p className="chapter-label" lang="en"><span aria-hidden>{twoDigits(index+1)}</span>{item.caption}</p>
            <h2>{item.title}</h2>
            <div className="chapter-links">
              <a className="next-beat" href={item.target}>{item.action}<ArrowDown size={17} aria-hidden /></a>
              <Link className="more-beats" href={item.path} prefetch={false}>{item.more}<ArrowUpRight size={17} aria-hidden /></Link>
            </div>
          </div>
          <SceneCredit index={index}/>
        </div>
      </div>
    </div>
  );
}
