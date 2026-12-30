import { createField } from "./field";
import { scenes, type Scene } from "./scenes";

// One canvas for all scenes. With a film the clock follows its position.
// With stills the opening keeps its original ambient animation.
export function attachLights(canvas:HTMLCanvasElement, intro:HTMLElement) {
  let painter=createField(canvas);
  let scene:Scene=scenes[0], position=0, paused=true;
  let phase:number|undefined;
  let x=0, y=0, tx=0, ty=0, age=0, last=0, job=0;
  let lost=false, visible=true, scale=1;
  const story=intro.parentElement!;
  const atHome=()=>scene.key==="edge" && position<=.001;
  const opening=()=>phase===undefined && atHome();
  const drift=()=>Math.abs(tx-x)+Math.abs(ty-y)>.001;
  const live=()=>!paused && visible && !document.hidden && !lost && (opening()||drift());
  function draw() {
    if(lost||!visible||document.hidden||!painter) return;
    const ambient = paused ? 0 : Math.max(0,1-Math.abs(position)*1.9);
    // Freeze the clock on first scroll. Multiplying elapsed time by an
    // easing curve would make the speed depend on time spent on the page.
    const elapsed = phase===undefined ? (scene.key==="edge"?age:0) : (phase-(scene.key==="edge"?0:.18))*5.2;
    const time = paused ? 0 : elapsed+position*4.8+6;
    const progress = paused ? 0 : Math.max(0,Math.min(1,position+.2));
    painter.draw({
      scene:scene.key, beam:scene.beam, after:scene.secondary, scale, time,
      scroll:progress, position:paused?0:position, x:x*ambient, y:y*ambient,
    });
  }
  function tick(now:number) {
    job=0;
    if(!live()) return;
    job=requestAnimationFrame(tick);
    if(last && now-last<15) return;
    const dt=last?Math.min(.06,(now-last)/1000):.016;
    last=now;
    if(opening()) age+=dt;
    if(drift()) {
      const f=1-Math.exp(-dt*9.2);
      x+=(tx-x)*f;
      y+=(ty-y)*f;
      if (atHome()) {
        intro.style.setProperty("--drift-x",(x*12).toFixed(2)+"px");
        intro.style.setProperty("--drift-y",(y*9).toFixed(2)+"px");
      }
    }
    draw();
  }
  function sync() {
    if (!live()) {
      cancelAnimationFrame(job);
      job=last=0;
    } else if(!job) job=requestAnimationFrame(tick);
    if(!job || !last) draw();
  }
  function cursor(e:PointerEvent) {
    if(paused||lost||!visible||e.pointerType!=="mouse") return;
    tx=e.clientX*2/innerWidth-1;
    ty=e.clientY*2/innerHeight-1;
    if(!job && live()) job=requestAnimationFrame(tick);
  }
  function reset(){
    tx=ty=0;
    if(!job && live()) job=requestAnimationFrame(tick);
  }
  function restore(){lost=false;painter?.destroy();painter=createField(canvas);sync();}
  function stop(e:Event){e.preventDefault();lost=true;sync();}
  story.addEventListener("pointermove",cursor,{passive:true});
  story.addEventListener("pointerleave",reset);
  canvas.addEventListener("webglcontextlost",stop);
  canvas.addEventListener("webglcontextrestored",restore);
  document.addEventListener("visibilitychange",sync);
  return {
    resize(width:number,height:number) {
      const ratio=Math.min(devicePixelRatio||1,1.65,Math.sqrt(3400000/Math.max(1,width*height)));
      const w=Math.round(width*ratio),h=Math.round(height*ratio);
      scale=w/Math.max(1,width);
      if(canvas.width!==w) canvas.width=w;
      if(canvas.height!==h) canvas.height=h;
    },
    seek(next:Scene,screen:number,intensity:number,frozen:boolean,playhead?:number) {
      phase=playhead;
      visible=intensity>.001;
      if (next!==scene || frozen || !visible) {
        x=tx=y=ty=0;
        if (scene.key==="edge") {
          intro.style.removeProperty("--drift-x");
          intro.style.removeProperty("--drift-y");
        }
      }
      scene=next;
      position=screen;
      paused=frozen;
      canvas.parentElement?.style.setProperty("--lights",intensity.toFixed(3));
      sync();
    },
    dispose() {
      cancelAnimationFrame(job);
      painter?.destroy();
      story.removeEventListener("pointermove",cursor);
      story.removeEventListener("pointerleave",reset);
      canvas.removeEventListener("webglcontextlost",stop);
      canvas.removeEventListener("webglcontextrestored",restore);
      document.removeEventListener("visibilitychange",sync);
    }
  };
}
