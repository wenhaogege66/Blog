/** Positions are document CSS pixels, independent of playback speed and direction. */
export type Shot = {top:number; hold:number; first:boolean; end:number};

function unit(n:number) { return Math.min(1, Math.max(0,n)); }

// A clip starts when its leading edge enters. Most frames are reserved for
// the pinned, unobstructed shot. Spread the remaining frames across the
// shaded reading area until the chapter has completely left the viewport.
export function sampleShot(shot:Shot, scroll:number, height:number) {
  const y=scroll-shot.top;
  const enter=shot.first ? 0 : .18;
  const tail=Math.max(1,shot.end-shot.top-shot.hold);
  const head=1-.18;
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
