/** Positions are document CSS pixels, independent of playback speed and direction. */
export type Shot = {top:number; hold:number; first:boolean; end:number};

function unit(n:number) { return Math.min(1, Math.max(0,n)); }

// The horizontal crop follows a subject through a shot. Like frame selection
// this is a pure function of position, with no time-based easing or inertia.
export function trackFocus(track:number[][], frame:number) {
  for(let i=1;i<track.length;i++) {
    const [end,b]=track[i];
    if(frame>end) continue;
    const [start,a]=track[i-1];
    return a+(b-a)*unit((frame-start)/(end-start));
  }
  return track.at(-1)?.[1]??50;
}

// A clip starts when its leading edge enters. Most frames are reserved for
// the pinned, unobstructed shot. Spread the remaining frames across the
// shaded reading area until the chapter has completely left the viewport.
export function sampleShot(shot:Shot, scroll:number, height:number, clip?:{frames?:number;tail?:number}) {
  const y=scroll-shot.top;
  const enter=shot.first ? 0 : .18;
  const tail=Math.max(1,shot.end-shot.top-shot.hold);
  // Keep the payoff visible before the heading leaves and reading shade rises.
  // The cut list specifies how many frames of the final shot can trail off.
  const head=clip?.tail && clip.frames && clip.frames>1 ? 1-clip.tail/(clip.frames-1) : .82;
  const across = y < 0
    ? enter * unit(1+y/height)
    : y < shot.hold
      ? enter+(head-enter)*unit(y/shot.hold)
      : head+(1-head)*unit((y-shot.hold)/tail);
  const screen = (y - Math.max(0, Math.min(y,shot.hold)))/height;
  return { progress:unit(across), screen };
}

/** Use a sample inside the last displayed frame, never duration itself.
 * Local files can have variable frame rates. The media decoder resolves
 * their exact frame instead of assuming a fixed FPS. */
export function clipTime(progress:number, duration:number, frames?:number) {
  if(!Number.isFinite(duration)||duration<=0) return 0;
  if(frames && frames>0) {
    const index=Math.round(unit(progress)*(frames-1));
    return (index+.25)*duration/frames;
  }
  return unit(progress)*Math.max(0,duration-Math.min(.02,duration*.5));
}
