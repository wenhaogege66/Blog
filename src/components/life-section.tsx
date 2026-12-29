"use client";

import Image from "next/image";
import { useState } from "react";
import { Maximize2 } from "lucide-react";
import { photos } from "@/lib/photos";
import { MediaViewer, useViewer, two } from "./media-viewer";
import SectionTitle from "./section-title";

const previewIds = ["tower","competition","beach","gym"];
const categories = ["全部","旅行","校园","日常"];

export function PhotoGallery({preview=false}:{preview?:boolean}) {
  const [group,setGroup] = useState("全部");
  const [index,setIndex] = useState(0);
  const album = group === "全部" ? photos : photos.filter(p=>p.category===group);
  const viewer = useViewer(album.length,index,setIndex);
  return (
    <>
      {!preview &&
        <div className="gallery-tools">
          <div className="filters with-js" role="group" aria-label="按主题筛选照片">
            {categories.map(name =>
              <button key={name} aria-pressed={group === name} onClick={() => {setGroup(name);setIndex(0);}}>
                {name}
              </button>
            )}
          </div>
          <span aria-live="polite">共 {album.length} 张</span>
        </div>}
      <div className={preview ? "still-strip" : "album-grid"} data-group={group}>
        {album.map((p,i) => {
          if (preview && !previewIds.includes(p.id)) return null;
          return (
            <a href={p.src} key={p.id} className={"photo photo-" + p.id} aria-haspopup="dialog"
              aria-label={"放大查看 · "+p.year+" · "+p.title}
              onClick={e => {
                if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                viewer.show(i,e.currentTarget);
              }}>
              <div className="photo-film">
                <Image fill src={p.thumb} alt={p.alt} style={{objectPosition:p.focus}} unoptimized />
                <span aria-hidden="true"><Maximize2 size={18}/></span>
              </div>
              <div className="photo-caption"><b>{p.title}</b><span>{p.year}</span></div>
              {!preview && <div className="photo-index" aria-hidden>{two(i+1)}</div>}
            </a>
          );
        })}
      </div>
      <MediaViewer viewer={viewer} item={album[index]} label="生活照片大图"/>
    </>
  );
}

export function LifeSection() {
  return (
    <section id="life" className="wrap home-block">
      <SectionTitle title="生活记录" caption="LIFE IN FRAMES" href="/life" label="打开相册" />
      <p className="album-note">玩《大航海 mini》和《大航海时代传说》的时候，我就想，有机会一定要去欧洲和美洲的港口城市逛逛。先翻几张上海、舟山的照片。还有我的队友和健身搭子。</p>
      <PhotoGallery preview />
    </section>
  );
}
