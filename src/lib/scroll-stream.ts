import streams from "./streams.json";

type Stream = (typeof streams)[keyof typeof streams];
type InitialRead = {path:string;controller:AbortController;request:Promise<Response|null>};

// A single forward fetch for each part prevents a new network range request
// for every jump. Scrubbing still uses the browser's native H.264 decoder.
export function attachStream(video:HTMLVideoElement, url:string, sync:()=>void, fallback:()=>void, complete:()=>void) {
  const match:Stream|undefined=streams[url as keyof typeof streams];
  const MS=window.MediaSource ?? (window as Window&{ManagedMediaSource?:typeof MediaSource}).ManagedMediaSource;
  if(!match || !MS?.isTypeSupported) return;
  const info=match;
  const type='video/mp4; codecs="'+info.codec+'"';
  if(!MS.isTypeSupported(type)) return;
  const source=new MS();
  const object=URL.createObjectURL(source);
  const page=window as Window & {__firstCut?:InitialRead};
  const early=page.__firstCut?.path===info.start?page.__firstCut:undefined;
  if(early)delete page.__firstCut;
  const controller=early?.controller??new AbortController();
  const {signal}=controller;
  let proceed!:()=>void;
  const intent=new Promise<void>(resolve=>{proceed=resolve;});
  const fail=()=>{if(!signal.aborted) fallback();};
  const opening=setTimeout(fail,4000);
  let available=0, wanted=-1;
  const present=new Set<number>();
  const headBytes=info.ends[info.lead-1];
  let pause:ReturnType<typeof setTimeout>|undefined;
  let jump:AbortController|undefined;
  let enqueue:(i:number,bytes:Uint8Array<ArrayBuffer>)=>Promise<void>;

  // A rapid fling on a slow connection can finish several seconds ahead
  // of the stream. After the user stops, request only the relevant GOP.
  // A server without byte ranges simply continues on the main stream.
  async function catchUp(index:number) {
    if(signal.aborted || present.has(index) || index<1 || index*5/24-available<.45)return;
    const tail=index>=info.lead;
    const path=tail?info.rest:info.start;
    if(!path)return;
    const base=tail?headBytes:0;
    const start=info.ends[index-1]-base,end=info.ends[index]-base;
    const total=(tail?info.ends[info.ends.length-1]:headBytes)-base;
    jump=new AbortController();
    const {signal:cancel}=jump;
    try {
      // A normal Range fetch may queue behind the ongoing cache write for
      // the same URL. Let only this short, urgent read bypass that lock.
      const r=await fetch(path,{signal:cancel,mode:"same-origin",redirect:"error",cache:"no-store",priority:"high",
        headers:{Range:"bytes="+start+"-"+(end-1)}});
      if(r.status!==206 || r.headers.get("content-range")!=="bytes "+start+"-"+(end-1)+"/"+total) {
        await r.body?.cancel();
        return;
      }
      const data=await r.arrayBuffer();
      if(!cancel.aborted && data.byteLength===end-start)await enqueue(index,new Uint8Array(data));
    } catch { /* The continuous download stays active on an interrupted seek. */ }
  }

  async function open() {
    clearTimeout(opening);
    const buffer=source.addSourceBuffer(type);
    source.duration=info.duration;
    function append(data:Uint8Array<ArrayBuffer>) {
      return new Promise<void>((resolve,reject)=>{
        buffer.onupdateend=()=>resolve();
        buffer.onerror=buffer.onabort=()=>reject(Error("Video buffer unavailable"));
        buffer.appendBuffer(data);
      });
    }
    // Only one append can own the decoder. Skip an already inserted range
    // when the sequential reader eventually reaches it.
    let queue=Promise.resolve();
    enqueue=(index,data)=>{
      queue=queue.then(async()=>{
        if(signal.aborted || present.has(index))return;
        await append(data);
        if(signal.aborted)return;
        present.add(index);
        const ranges=buffer.buffered;
        if(ranges.length)available=ranges.end(0);
        sync();
      });
      return queue;
    };
    async function receive(path:string,first:number,limit:number) {
      const response=await (first===0 && early?early.request:fetch(path,{signal,mode:"same-origin",redirect:"error"}));
      if(!response?.ok || !response.body) throw Error("Clip unavailable");
      const reader=response.body.getReader();
      let index=first, offset=0;
      const length=(i:number)=>info.ends[i]-(i?info.ends[i-1]:0);
      let group=new Uint8Array(length(index));
      for(;;) {
        const {value,done}=await reader.read();
        if(done)break;
        for(let pos=0;pos<value.length;) {
          if(index>=limit)throw Error("Unexpected media length");
          const n=Math.min(group.length-offset,value.length-pos);
          group.set(value.subarray(pos,pos+n),offset);
          pos+=n;
          offset+=n;
          if(offset===group.length){
            await enqueue(index,group);
            if(signal.aborted)return;
            offset=0;
            if(++index<limit)group=new Uint8Array(length(index));
          }
        }
      }
      if(index!==limit)throw Error("Truncated video part");
    }
    await receive(info.start,0,info.lead);
    if(info.rest) {
      await intent;
      if(!signal.aborted)await receive(info.rest,info.lead,info.ends.length);
    }
    if(signal.aborted)return;
    if(available<info.duration-.01)throw Error("Truncated clip");
    source.endOfStream();
    complete();
    sync();
  }
  source.addEventListener("sourceopen",()=>void open().catch(fail),{once:true,signal});
  video.disableRemotePlayback=true;
  video.src=object;
  video.load();
  return {
    proceed,
    duration:info.duration,
    buffered:()=>available>=info.duration-.01,
    // While a swipe outruns the connection, continue displaying new complete
    // samples as they arrive, without seeking into an unbuffered gap.
    target(time:number) {
      const index=Math.floor(time*24/5);
      if(time!==wanted){
        wanted=time;
        clearTimeout(pause);
        jump?.abort();
        if(time>available+.45)pause=setTimeout(()=>void catchUp(index),130);
      }
      return present.has(index)?time:Math.min(time,Math.max(0,available-.75/24));
    },
    close() {
      clearTimeout(pause);
      jump?.abort();
      clearTimeout(opening);
      controller.abort();
      proceed();
      URL.revokeObjectURL(object);
    },
  };
}
