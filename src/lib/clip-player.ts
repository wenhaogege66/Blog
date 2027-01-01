import { clipTime, trackFocus } from "./scroll-film";
import { attachStream } from "./scroll-stream";
import highlights from "./highlights.json";

export type Clip = {
  url:string;
  name:string;
  frames?:number;
  tail?:number;
  cues?:{frame:number;shot:string;track?:number[][]}[];
  start?:number;
  end?:number;
  duration?:number;
};

export const originals:Clip[] = highlights;
export const studies:Clip[] = ["霓虹夜航","倒悬都会","暮色城垣","月下灯桥"].map((name,i)=>({
  name, frames:120, url:"/motion/"+["edge","spider","titan","blade"][i]+".mp4",
}));

// The browser only decodes samples. Its playback clock never starts. An
// in-flight seek owns the decoder until seeked: wheel bursts collapse down
// to the latest requested sample instead of starving it with cancellations.
export function createClipPlayer(plate:HTMLElement,video:HTMLVideoElement,complete:()=>void) {
  let clip:Clip|undefined;
  let stream:ReturnType<typeof attachStream>;
  let progress=0, visible=false, enabled=false, failed=false, disposed=false;
  let requested=-1, framed=-1;
  const reject=()=>{
    if (!clip || disposed) return;
    if(stream) {
      // Unsupported stream, eviction, or a connection interrupted mid-part.
      // Retry once using the original native MP4, preserving the scroll target.
      stream.close();
      stream=undefined;
      requested=framed=-1;
      plate.dataset.movie="loading";
      video.src=clip.url;
      video.load();
      return;
    }
    failed=true;
    plate.dataset.movie="error";
  };
  const sync=()=>{
    if (!enabled || !clip || !visible || disposed || failed || document.hidden) return;
    if (video.readyState<1 || !Number.isFinite(video.duration)) return;
    // WebKit can parse the initialization box before it knows the display
    // dimensions. Wait for the first decoded frame or resize in that case.
    if(stream && !video.videoWidth)return;
    if (!video.videoWidth || video.duration<=0) {reject();return;}
    const start=clip.start??0;
    // MSE can round the duration to microseconds at endOfStream. Use the
    // exact sample timescale for a consistent target in either direction.
    const duration=stream?.duration??(Math.min(clip.end??video.duration,video.duration)-start);
    const aim=start+clipTime(progress,duration,clip.frames);
    const time=stream?.target(aim)??aim;
    if(video.seeking) return;
    // Crop the frame that was actually decoded, even if a newer scroll
    // position is waiting. A slow seek mustn't reframe the preceding shot.
    if(video.readyState>=2 && clip.frames && clip.cues) {
      const frame=Math.floor(video.currentTime*clip.frames/duration);
      if(frame!==framed) {
        framed=frame;
        const cue=clip.cues.findLast(c=>c.frame<=frame);
        if(cue && plate.dataset.shot!==cue.shot) {
          plate.dataset.shot=cue.shot;
          plate.style.removeProperty("--track");
        }
        if(cue?.track) plate.style.setProperty("--track",trackFocus(cue.track,frame-cue.frame).toFixed(2)+"%");
      }
    }
    if(Math.abs(requested-time)>.0005) {
      requested=time;
      if (Math.abs(video.currentTime-time)>.0005) {
        try { video.currentTime=time; } catch { reject(); }
        return;
      }
    }
    if(video.readyState>=2 && !video.seeking && plate.dataset.movie!=="ready") {
      plate.dataset.movie="ready";
    }
  };
  const hold=()=>video.pause();
  const events=["loadedmetadata","loadeddata","canplay","seeked","resize"];
  for(const key of events) video.addEventListener(key,sync);
  document.addEventListener("visibilitychange",sync);
  video.addEventListener("error",reject);
  video.addEventListener("play",hold);
  const release=()=>{
    stream?.close();
    stream=undefined;
    clip=undefined;
    failed=false;
    requested=-1;
    framed=-1;
    video.pause();
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
    delete plate.dataset.movie;
    delete plate.dataset.local;
    delete plate.dataset.shot;
    plate.style.removeProperty("--track");
  };
  return {
    buffered:()=>stream?.buffered()??true,
    warm(){if(enabled && visible)stream?.proceed();},
    seek(next:Clip,at:number,shown:boolean,warm:boolean,frozen:boolean) {
      enabled=!frozen;
      visible=shown;
      if (frozen || disposed) return;
      progress=at;
      if (clip && next.url!==clip.url) release();
      if(!shown && !warm) return;
      if(!clip) {
        requested=-1;
        clip=next;
        if(next.cues?.length) plate.dataset.shot=next.cues[0].shot;
        if (next.duration) plate.dataset.local="true";
        plate.dataset.movie="loading";
        video.muted=true;
        video.preload="auto";
        stream=attachStream(video,next.url,sync,reject,complete);
        if(!stream){
          video.src=next.url;
          video.load();
        }
      } else clip=next;
      if(progress>0)stream?.proceed();
      sync();
    },
    dispose() {
      disposed=true;
      for (const key of events) video.removeEventListener(key,sync);
      document.removeEventListener("visibilitychange",sync);
      video.removeEventListener("error",reject);
      video.removeEventListener("play",hold);
      release();
    }
  };
}
