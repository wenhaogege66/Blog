"use client";

import { useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Clapperboard, Disc3, Gamepad2, Soup, Tv, type LucideIcon } from "lucide-react";
import ChapterHead from "./chapter-head";
import { films, food, games, read, records, series, wish } from "@/lib/interests";
import { Artwork, MediaViewer, useViewer, two, type Frame } from "./media-viewer";

const books = [...read,...wish];

function Bookcase() {
  const [current,select]=useState(0);
  const viewer=useViewer(books.length,current,select);
  return (
    <article className="bookcase pastime">
      <h3><BookOpen size={19} aria-hidden />书架</h3>
      <div className="shelves">
        {[read,wish].map((group,k)=>(
          <div className="shelf" key={k}>
            <h4>{k ? "想读" : "读过"}</h4>
            <div className="books">
              {group.map((book,i) => (
                <a key={book.title} href={book.src} aria-haspopup="dialog" aria-label={"翻看《"+book.title+"》书封"}
                  onClick={e=>{
                    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    viewer.show(i+(k?read.length:0),e.currentTarget);
                  }}>
                  <Artwork item={book}/>
                </a>
              ))}
            </div>
            <p>{k ? "《挪威的森林》排了好几年，最近又给它找了两个伴。" :
              "小时候跟着我姐翻《知音漫客》和《飒漫画》。初中读曹文轩，高中一放假就看东野圭吾。"}</p>
          </div>
        ))}
      </div>
      <MediaViewer viewer={viewer} item={books[current]} label="书封" />
    </article>
  );
}

function Thumbnails({items,current,onSelect,label}:{
  items:Frame[]; current:number; onSelect:(index:number)=>void; label:string;
}) {
  return (
    <div className="thumbs with-js" role="group" aria-label={label}>
      {items.map((item,i)=>(
        <button key={item.title} type="button" aria-label={item.title} aria-pressed={current===i} onClick={()=>onSelect(i)}>
          <Artwork item={item} />
        </button>
      ))}
    </div>
  );
}

function Music() {
  const [index,select]=useState(0);
  const viewer=useViewer(records.length,index,select);
  const item=records[index];
  return (
    <article className="record-deck pastime">
      <h3><Disc3 size={20} aria-hidden />耳机里常听的</h3>
      <div className="record-story">
        <p>小学二年级，电视上有人点播了《The Phoenix》，配的是英雄联盟的 MV。那是我喜欢上的第一首英文歌。</p>
        <p>大二报过云峰十佳歌手，没进决赛。想想还是和熟人去 KTV 唱得最开心。</p>
      </div>
      <figure className="record">
        <a href={item.src} className="turntable" aria-haspopup="dialog" {...viewer.swipe}
          aria-label={"放大查看 "+item.title+" 的专辑《"+item.caption+"》"}
          onClick={e=>{
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            viewer.show(index,e.currentTarget);
          }}>
          <span className="vinyl" aria-hidden><i /></span>
          <span className="jacket" key={index}><Artwork item={item}/></span>
        </a>
        <figcaption aria-live="polite" aria-atomic="true">
          <span>{two(index+1)} / {two(records.length)}</span>
          <strong>{item.title}</strong><span>{item.caption}</span>
        </figcaption>
      </figure>
      <Thumbnails items={records} current={index} onSelect={select} label="选一张专辑"/>
      <MediaViewer viewer={viewer} item={item} label="专辑封面"/>
    </article>
  );
}

type PickProps = { title:string; icon:LucideIcon; collection:Frame[]; kind:string };

function Pick({title,icon:Icon,collection,kind}:PickProps) {
  const [index,select]=useState(0);
  const viewer=useViewer(collection.length,index,select);
  const item=collection[index];
  const label=kind==="food"?item.title:"《"+item.title+"》";
  const unit=kind==="food"?"张":"部";
  return (
    <article className={"pick pastime pick-"+kind}>
      <a href={item.src} className="pick-preview" aria-haspopup="dialog" {...viewer.swipe}
        aria-label={"放大查看"+label}
        onClick={e=>{
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          viewer.show(index,e.currentTarget);
        }}>
        <Artwork className="pick-art" item={item}/>
      </a>
      <h3><Icon size={19} aria-hidden />{title}</h3>
      <div className="pick-controls with-js">
        <span aria-hidden>{two(index+1)} / {two(collection.length)}</span>
        <button type="button" aria-label={"上一"+unit+title} onClick={()=>viewer.step(-1)}><ChevronLeft size={18}/></button>
        <button type="button" aria-label={"下一"+unit+title} onClick={()=>viewer.step(1)}><ChevronRight size={18}/></button>
      </div>
      <div className="pick-note" aria-live="polite" aria-atomic="true">
        <h4>{item.title}</h4>
        <p>{item.caption}</p>
      </div>
      {kind==="game" && <Thumbnails items={collection} current={index} onSelect={select} label="选一款游戏"/>}
      <MediaViewer viewer={viewer} item={item} label={title+"画面"}/>
    </article>
  );
}

export default function Hobbies() {
  return (
    <section className="chapter" id="hobbies" data-chapter="blade">
      <ChapterHead index={3} />
      <div id="interests" className="interests wrap chapter-body">
        <Music/>
        <Bookcase/>
        <Pick title="电影" kind="film" icon={Clapperboard} collection={films}/>
        <Pick title="动漫" kind="anime" icon={Tv} collection={series}/>
        <Pick title="游戏" kind="game" icon={Gamepad2} collection={games}/>
        <Pick title="家乡味道" kind="food" icon={Soup} collection={food}/>
      </div>
    </section>
  );
}
