import type { FieldFrame } from "./field";
import { projection } from "./projection";

type Point=[number,number,number];
const {sin,cos,PI}=Math;

// A small perspective projection for devices with WebGL disabled. The two
// halves of each orbit straddle the facets instead of crossing over them.
export function drawPrism(ctx:CanvasRenderingContext2D,f:FieldFrame) {
  const {width,height}=ctx.canvas;
  const pose=projection(f,width/f.scale,height/f.scale);
  const t=f.time;
  const radius=height*pose.r;
  const tilt=-.33+.12*sin(t*.72)-f.position*1.7;
  const pitch=.28+.18*cos(t*.51)-f.y*.32;
  const point=(x:number,y:number,z:number):Point=>{
    const s=1/(1-.247*z);
    return [x*s,-y*s,z];
  };
  function vertex(i:number,y:number,r:number):Point {
    const angle=i*PI/3+t*.49+f.x*.61;
    const x=cos(angle)*r;
    const z=sin(angle)*r;
    const a=cos(pitch)*y-sin(pitch)*z;
    return point(cos(tilt)*x-sin(tilt)*a,sin(tilt)*x+cos(tilt)*a,sin(pitch)*y+cos(pitch)*z);
  }
  function arcs(front:boolean) {
    ctx.lineWidth=Math.max(.009,1/radius);
    for (let i=0;i<3;i++) {
      ctx.globalAlpha=front?.93:.63;
      ctx.strokeStyle=i===1?f.after:f.beam;
      ctx.setLineDash(i===2?[.042,.03]:[]);
      const a=(i-1)*.74+f.position*1.9+.17*sin(t*.42+i);
      const r=1+.21*i;
      ctx.beginPath();
      for(let j=0;j<=64;j++) {
        const b=PI*(j/64+(front?0:1));
        const x=r*cos(b), y=r*sin(b)*(.3+.15*cos(t*.51+i));
        const [u,v]=point(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),r*sin(b));
        ctx.lineTo(u,v);
      }
      ctx.stroke();
    }
  }
  ctx.save();
  ctx.translate(width*pose.x,height*pose.y);
  ctx.scale(radius,radius);
  arcs(false);
  ctx.globalAlpha=1;
  ctx.setLineDash([]);
  ctx.lineWidth=.008;
  ctx.strokeStyle="#caffff";
  const triangles:Point[][]=[];
  for(let i=0;i<6;i++) {
    const a=vertex(i,.23,.33),b=vertex(i+1,.23,.33);
    const c=vertex(i+.3,-.09,.42),d=vertex(i+1.3,-.09,.42);
    triangles.push([a,b,vertex(0,.76,0)],[a,b,c],[b,c,d],[c,d,vertex(0,-.76,0)]);
  }
  const depth=(face:Point[])=>face[0][2]+face[1][2]+face[2][2];
  triangles.sort((a,b)=>depth(a)-depth(b)).forEach(([a,b,c],i)=>{
    const prism=ctx.createLinearGradient(a[0],a[1],c[0],c[1]);
    prism.addColorStop(0,i%3?"#300786":"#135fc9");
    prism.addColorStop(1,i%2?f.beam:"#d295ff");
    ctx.beginPath();
    ctx.moveTo(a[0],a[1]);
    ctx.lineTo(b[0],b[1]);
    ctx.lineTo(c[0],c[1]);
    ctx.closePath();
    ctx.fillStyle=prism;
    ctx.fill();
    ctx.stroke();
  });
  arcs(true);
  ctx.restore();
}
