import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";

type Scene = "life" | "projects" | "experience";

export default function SceneCover({scene, title, caption, back}: {scene:Scene; title:string; caption:string; back:string}) {
  return (
    <header className={"scene-cover " + scene + "-scene"}>
      <Image className="scene-image" alt="" fill priority unoptimized src={"/art/" + scene + ".webp"} />
      <div className="wrap scene-info">
        <Link className="back-link" href={"/#" + back}><ArrowLeft size={16}/> 回到首页</Link>
        <p className="kicker" lang="en">{caption}</p>
        <h1>{title}</h1>
      </div>
    </header>
  );
}
