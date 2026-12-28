"use client";

import Image from "next/image";
import { useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Clapperboard, Gamepad2, Maximize2, Tv, type LucideIcon } from "lucide-react";
import { stillPath } from "@/lib/scenes";
import { MediaViewer, useViewer, two, type Frame } from "./media-viewer";

function still(id:string, title:string, alt:string, caption:string):Frame {
  return { src:stillPath(id), title, alt, caption };
}

const films = [
  still("norwegian", "挪威的森林", "《挪威的森林》剧照，两人在树荫下交谈", "原著从大二排到了研一，倒是电影先插了队。"),
  still("fall", "蜘蛛侠：平行宇宙", "迈尔斯从纽约的楼顶跃下", "我最喜欢的两部蜘蛛侠电影之一。另一部，往右翻。"),
  still("brooklyn", "蜘蛛侠：纵横宇宙", "迈尔斯和格温并肩坐在倒悬的城市下", "两部都看过了，等着《蜘蛛侠：超越宇宙》。"),
];
const series = [
  still("ling", "灵笼", "《灵笼》中的白月魁与伙伴们", "小时候追《斗破苍穹》的漫画，现在在追《灵笼》。"),
  still("moon", "赛博朋克：边缘行者", "露西在夜之城仰望升空的火箭", "最喜欢第一部。夜之城的霓虹，还有露西想去的月球。"),
  still("siblings", "鬼灭之刃", "《鬼灭之刃》立志篇的炭治郎和祢豆子", "炭治郎和祢豆子，这对兄妹的故事从一场大雪开始。"),
  still("eren", "进击的巨人", "艾伦与调查兵团群像", "从一堵墙，到墙外的海。"),
];
const games = [
  still("elden", "艾尔登法环", "《艾尔登法环》交界地与黄金树", "我玩得最久、印象最深的单机游戏。"),
];
const books = [
  still("white-night", "白夜行", "东野圭吾《白夜行》书封", "东野圭吾 · 南海出版公司"),
  still("suspect-x", "嫌疑人X的献身", "东野圭吾《嫌疑人X的献身》书封", "东野圭吾 · 南海出版公司"),
  still("namiya", "解忧杂货店", "东野圭吾《解忧杂货店》书封", "东野圭吾 · 南海出版公司"),
  still("sunflower", "青铜葵花", "曹文轩《青铜葵花》书封", "曹文轩 · 中国少年儿童出版社"),
];

function Bookcase() {
  const [current, select] = useState(0);
  const viewer = useViewer(books.length,current,select);
  return (
    <article className="bookcase pastime">
      <h3><BookOpen size={19} aria-hidden />书架</h3>
      <div className="books">
        {books.map((book,i) => (
          <a key={book.src} href={book.src} aria-haspopup="dialog" aria-label={"翻看《"+book.title+"》书封"}
            onClick={e=>{
              if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              viewer.show(i,e.currentTarget);
            }}>
            <Image src={book.src} fill unoptimized alt={book.alt} />
          </a>
        ))}
      </div>
      <p>高中一放假就读东野圭吾。再往前翻，初中读的《青铜葵花》和《根鸟》，到现在还记得。</p>
      <MediaViewer viewer={viewer} item={books[current]} label="书封" />
    </article>
  );
}

type PickProps = { title:string; icon:LucideIcon; collection:Frame[]; kind:string };

function Pick({title,icon:Icon,collection,kind}:PickProps) {
  const [index,select] = useState(0);
  const viewer = useViewer(collection.length,index,select);
  const item = collection[index];
  return (
    <article className={"pick pastime pick-" + kind}>
      <a href={item.src} className="pick-preview" aria-haspopup="dialog" {...viewer.swipe}
        aria-label={"放大查看《"+item.title+"》"}
        onClick={e=>{
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          viewer.show(index,e.currentTarget);
        }}>
        <Image className="pick-art" fill unoptimized src={item.src} alt={item.alt} />
        <Maximize2 size={19} aria-hidden />
      </a>
      <h3><Icon size={19} aria-hidden />{title}</h3>
      {collection.length > 1 &&
        <div className="pick-controls with-js">
          <span aria-hidden>{two(index+1)} / {two(collection.length)}</span>
          <button type="button" aria-label={"上一部"+title} onClick={()=>viewer.step(-1)}><ChevronLeft size={18}/></button>
          <button type="button" aria-label={"下一部"+title} onClick={()=>viewer.step(1)}><ChevronRight size={18}/></button>
        </div>}
      <div className="pick-note" aria-live="polite" aria-atomic="true">
        <h4>{item.title}</h4>
        <p>{item.caption}</p>
      </div>
      <MediaViewer viewer={viewer} item={item} label={title+"画面"}/>
    </article>
  );
}

export default function Hobbies() {
  return (
    <section className="wrap home-block" id="hobbies">
      <div className="section-title">
        <div>
          <p className="kicker" lang="en">AFTER HOURS</p>
          <h2>生活爱好</h2>
        </div>
      </div>
      <div className="interests">
        <Bookcase />
        <Pick title="电影" kind="film" icon={Clapperboard} collection={films} />
        <Pick title="动漫" kind="anime" icon={Tv} collection={series} />
        <Pick title="游戏" kind="game" icon={Gamepad2} collection={games} />
      </div>
    </section>
  );
}
