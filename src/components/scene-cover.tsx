import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { scenes, stillPath } from "@/lib/scenes";

const covers = {
  projects: scenes[1],
  experience: scenes[2],
  life: {
    id:"tanjiro", companion:"", description:"灶门炭治郎挥刀", label:"鬼灭之刃",
    origin:"https://demonslayer-anime.com/infinitycastle/character/"
  },
};

type Scene = keyof typeof covers;

export default function SceneCover({scene, title, caption, back}: {scene:Scene; title:string; caption:string; back:string}) {
  const art = covers[scene];
  return (
    <header className={"scene-cover " + scene + "-scene"}>
      {art.companion && <Image className="cover-atmosphere" alt="" fill priority decoding="sync" unoptimized src={stillPath(art.companion)} />}
      <div className="cover-main">
        <Image className="scene-image" alt={art.label + " · " + art.description} fill priority decoding="sync" unoptimized src={stillPath(art.id)}/>
      </div>
      <div className="cover-ink" aria-hidden/>
      <div className="wrap scene-info">
        <Link className="back-link" href={"/#" + back}><ArrowLeft size={16}/> 回到首页</Link>
        <p className="kicker" lang="en">{caption}</p>
        <h1>{title}</h1>
        <a href={art.origin} target="_blank" rel="noopener noreferrer" title="画面出处" className="cover-credit">{art.label} <ArrowUpRight size={13}/></a>
      </div>
    </header>
  );
}
