"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Clapperboard, FolderOpen, RotateCcw, X } from "lucide-react";
import { originals, studies, type Clip } from "@/lib/clip-player";
import { scenes } from "@/lib/scenes";

const Collection = createContext<{clips:Clip[]; open:(index:number)=>void}>({
  clips:originals, open:()=>{},
});
export const useClips=()=>useContext(Collection);

export function ClipCue({index}:{index:number}) {
  const {clips,open}=useClips();
  const local=!!clips[index].duration;
  return (
    <button className="clip-cue" type="button" onClick={()=>open(index)}
      title="更换本地视频" aria-haspopup="dialog" aria-label={"更换第 "+(index+1)+" 幕视频"}>
      <span className="clip-name" data-personal={local}>{local?"本地片段":clips[index].name}</span>
      <span className="clip-meter" aria-hidden="true"><span/></span>
      <Clapperboard size={16} aria-hidden/>换片
    </button>
  );
}

function checkDuration(url:string):Promise<number> {
  return new Promise((resolve,reject)=>{
    const probe=document.createElement("video");
    probe.muted=true;
    probe.playsInline=true;
    probe.preload="auto";
    const timer=window.setTimeout(()=>done(false),12000);
    function done(loaded:boolean) {
      window.clearTimeout(timer);
      const duration=probe.duration;
      if (loaded && probe.videoWidth>0 && Number.isFinite(duration) && duration>0) resolve(duration);
      else reject(new Error("浏览器无法读取这段视频，试试 H.264 编码的 MP4。"));
      probe.onloadeddata=probe.onerror=null;
      probe.removeAttribute("src");
      probe.load();
    }
    probe.onloadeddata=()=>done(true);
    probe.onerror=()=>done(false);
    probe.src=url;
  });
}

// The local preview, like the background, has no playback loop. Mark a
// range visually, or enter exact seconds without ever uploading the file.
function TrimPreview({clip,duration}:{clip:Clip;duration:number}) {
  const video=useRef<HTMLVideoElement>(null);
  const [cursor,setCursor]=useState(clip.start??0);
  const [start,setStart]=useState(String(clip.start??0));
  const [end,setEnd]=useState(String(clip.end??duration));
  function show(t:number) {
    if(!Number.isFinite(t)) return;
    const value=Math.max(0,Math.min(t,duration));
    setCursor(value);
    const screen=video.current;
    if(screen && screen.readyState>=1) screen.currentTime=Math.min(value,Math.max(0,duration-.01));
  }
  return (
    <>
      <video className="trim-preview" ref={video} src={clip.url} playsInline muted preload="auto"
        disablePictureInPicture disableRemotePlayback aria-label="本地片段预览" onLoadedMetadata={()=>show(cursor)}/>
      <div className="trim-track">
        <input type="range" min="0" max={duration} step="any" aria-label="预览片段位置"
          value={cursor} onChange={e=>show(e.target.valueAsNumber)}/>
        <output>{cursor.toFixed(2)} / {duration.toFixed(2)} s</output>
      </div>
      <div className="trim-fields">
        <div>
          <label>开始（秒）<input type="number" required min="0" name="start" step="any" value={start}
            onChange={e=>{setStart(e.target.value);show(e.target.valueAsNumber)}}/></label>
          <button type="button" onClick={()=>setStart(cursor.toFixed(3))}>设为起点</button>
        </div>
        <div>
          <label>结束（秒）<input type="number" required min="0" name="end" step="any" value={end}
            onChange={e=>{setEnd(e.target.value);show(e.target.valueAsNumber)}}/></label>
          <button type="button" onClick={()=>setEnd(cursor.toFixed(3))}>设为终点</button>
        </div>
      </div>
    </>
  );
}

export function ClipLibrary({children}:{children:ReactNode}) {
  const [defaults,setDefaults]=useState(originals);
  const [overrides,setOverrides]=useState<(Clip|undefined)[]>([]);
  const clips=useMemo(()=>defaults.map((clip,i)=>overrides[i]??clip),[defaults,overrides]);
  const [active,setActive]=useState(0);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);
  const [editing,setEditing]=useState(false);
  const urls=useRef(new Set<string>());
  const dialog=useRef<HTMLDialogElement>(null);
  const picker=useRef<HTMLInputElement>(null);
  const clip=clips[active];
  useEffect(()=>{
    const view=new URLSearchParams(location.search).get("view");
    if(view==="art"||view==="film") setDefaults(studies);
    const files=urls.current;
    return ()=>{files.forEach(url=>URL.revokeObjectURL(url));files.clear();};
  },[]);

  function choose(index:number) {
    setActive(index);
    setError("");
  }
  function open(index:number) {
    choose(index);
    setEditing(true);
    dialog.current?.showModal();
    if(dialog.current) dialog.current.scrollTop=0;
  }
  function update(next?:Clip) {
    if(clip.url!==next?.url && urls.current.delete(clip.url)) URL.revokeObjectURL(clip.url);
    setOverrides(list=>defaults.map((_,i)=>i===active?next:list[i]));
    setError("");
  }
  async function replace(file?:File) {
    if(!file || loading) return;
    const url=URL.createObjectURL(file);
    urls.current.add(url);
    setLoading(true);
    setError("");
    try {
      const duration=await checkDuration(url);
      if(!urls.current.has(url)) return;
      update({url,name:file.name,duration,start:0,end:duration});
    } catch {
      URL.revokeObjectURL(url);
      urls.current.delete(url);
      setError("无法解码此片段。请选用当前浏览器支持的视频，如 H.264 编码的 MP4。");
    } finally { setLoading(false); }
  }
  return (
    <Collection.Provider value={{clips,open}}>
      <dialog className="clip-library" ref={dialog} aria-labelledby="clip-library-title" onClose={()=>setEditing(false)}
        onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
        <div className="clip-inner">
          <header>
            <h2 id="clip-library-title">更换背景视频</h2>
            <button type="button" aria-label="关闭换片窗口" onClick={()=>dialog.current?.close()}><X size={21}/></button>
          </header>
          <p>本地视频会临时替换这一幕。文件只在本页读取，不上传。刷新后恢复默认片段。</p>
          <div className="clip-tabs" role="group" aria-label="选择场景">
            {scenes.map((scene,i)=>(
              <button key={scene.key} type="button" aria-pressed={active===i} disabled={loading}
                onClick={()=>choose(i)}>
                <span>0{i+1}</span>{["霓虹","漫画","城墙","水景"][i]}
              </button>
            ))}
          </div>
          <strong>{scenes[active].label}</strong>
          <span className="clip-current">{clip.duration?"本地片段 · ":defaults===studies?"原创样片 · ":"PV 选段 · "}{clip.name}</span>
          <div className="clip-actions">
            <input ref={picker} type="file" accept="video/*" hidden aria-label="选择本地视频文件"
              onChange={e=>{void replace(e.target.files?.[0]);e.target.value=""}} />
            <button className="file-action" type="button" disabled={loading} onClick={()=>picker.current?.click()}>
              <FolderOpen size={18}/>{loading?"正在读取…":"选择本地视频"}
            </button>
            {clip.duration && <button type="button" disabled={loading} onClick={()=>update()}>
              <RotateCcw size={15}/>恢复默认
            </button>}
          </div>
          {editing && clip.duration && <form key={clip.url} onChange={()=>setError("")} onSubmit={e=>{
            e.preventDefault();
            const data=new FormData(e.currentTarget);
            const start=Number(data.get("start")),end=Number(data.get("end"));
            if(!clip.duration || start<0 || end<=start || end>clip.duration+.001) {
              setError("结束时间需要晚于开始时间，并且不能超过片长。");
              return;
            }
            update({...clip,start,end:Math.min(clip.duration,end)});
            dialog.current?.close();
          }}>
            <TrimPreview clip={clip} duration={clip.duration} />
            <button type="submit" disabled={loading}>使用这段画面</button>
          </form>}
          {error && <p role="alert">{error}</p>}
          <button className="clip-done" type="button" onClick={()=>dialog.current?.close()}>回到页面</button>
        </div>
      </dialog>
      {children}
    </Collection.Provider>
  );
}
