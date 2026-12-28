// A folded paper glider. Perspective projection and painter's sorting keep the
// eight small triangles inexpensive, even on phones without GPU acceleration.
type Vertex = [x: number, y: number, z: number];
type Point = { x: number; y: number; z: number };
const vertices: Vertex[] = [
  [1.25, 0, 0], [-.86, .30, 0],
  [-.64, -.02, .085], [-.64, -.02, -.085],
  [-1.12, -.19, .85], [-1.12, -.19, -.85],
  [-.63, -.055, .39], [-.63, -.055, -.39],
];
const faces = [
  [0,1,2], [0,1,3], [0,2,6], [0,3,7], [0,6,4], [0,7,5], [2,4,6], [3,5,7],
];
const palette = ["#a81622","#650e22","#ff3c35","#e0252b","#ff8060","#ff5438","#e62a26","#c01b26"];
const {sin, cos, min, max} = Math;

export function renderFlight(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, scroll: number, mx: number, my: number) {
  const narrow = h > 560 && (w <= 760 || w/h < .81);
  const unit = min(w, h * 1.75);
  const focal = unit * .8;
  const phase = t * .29 + scroll * 3.7;
  const scale = max(15, unit * .028);
  function path(a: number): Vertex {
    return [
      w * ((narrow ? .76 : .527) + .103 * sin(a) + mx * .028 + .22 * scroll),
      h * ((narrow ? .125 : .217) + .036 * sin(2*a + .7) + my * .025 + .48 * scroll),
      focal * (.24 * cos(a) + .47 * scroll),
    ];
  }
  const [cx, cy, cz] = path(phase);
  const project = ([x,y,z]: Vertex): Point => {
    const zoom = focal / (focal - z);
    return {x: cx + (x-cx) * zoom, y: cy + (y-cy) * zoom, z};
  };
  // Heading follows the local tangent of the orbit. The plane rolls in a turn.
  const yaw = Math.atan2(-.92*sin(phase), cos(phase));
  const pitch = .16*cos(phase*2+.7) + .09*sin(phase) + scroll * .43;
  const bank = .58 + .28*sin(t*.61) + .12*mx + scroll * 4.7;
  const model = vertices.map(([x, y, z]) => {
    const b = cos(bank)*y - sin(bank)*z;
    const d = sin(bank)*y + cos(bank)*z;
    const u = x*cos(pitch)-b*sin(pitch);
    return project([
      cx + scale*(u*cos(yaw)-d*sin(yaw)),
      cy + scale*(x*sin(pitch)+b*cos(pitch)),
      cz + scale*(u*sin(yaw)+d*cos(yaw)),
    ]);
  });
  const line = ctx.createLinearGradient(cx,cy,cx - Math.sign(cos(phase))*unit*.09,cy+unit*.025);
  line.addColorStop(0, "rgba(255,230,195,.77)");
  line.addColorStop(1, "rgba(255,199,172,0)");
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = line;
  ctx.beginPath();
  ctx.moveTo(model[1].x,model[1].y);
  for (let i = 6; i <= 40; i++) {
    const p = project(path(phase-i*.024));
    ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();

  ctx.lineJoin = "round";
  ctx.lineWidth = Math.min(1.4,scale*.024);
  const panels = faces.map(([a,b,c], i) => ({a:model[a],b:model[b],c:model[c],i}));
  panels.sort((p,q) => p.a.z+p.b.z+p.c.z-q.a.z-q.b.z-q.c.z);
  for (const {a,b,c,i} of panels) {
    ctx.beginPath();
    ctx.moveTo(a.x,a.y);
    ctx.lineTo(b.x,b.y);
    ctx.lineTo(c.x,c.y);
    ctx.closePath();
    ctx.fillStyle = palette[i];
    ctx.fill();
    ctx.strokeStyle = i >= 4 ? "#ffb099" : "#851a27";
    ctx.stroke();
  }
}

// Scattered points have deterministic initial positions. No texture downloads.
const sparks = Array.from({length: 96}, (_,i) => ({
  x: (i*.61803398875)%1, y: (i*.327322+ .731)%1, d: (.371*i)%1, s: (i*17)%9,
}));

export function renderAir(ctx: CanvasRenderingContext2D, w:number, h:number, t:number, progress:number, day:boolean) {
  ctx.clearRect(0,0,w,h);
  if (!day) {
    for (const dot of sparks) {
      const x = dot.x*w;
      const y = dot.y*h*.41;
      const r = .48 + dot.d*.79;
      ctx.fillStyle = "#fff1cf";
      ctx.globalAlpha = .12 + .62*((1+sin(t*(dot.d+.48) + dot.s + x))*.5)**3;
      ctx.fillRect(x,y,r,r);
      if(dot.d > .94) {
        ctx.fillRect(x+r/2-.4,y-3,.8,6+r);
        ctx.fillRect(x-2,y+r/2-.45,4+r,.9);
      }
    }
    const time = t % 11;
    if (time < 1.25) {
      const x = w*(.77-time*.29), y = h*(.01+time*.21);
      const trail = ctx.createLinearGradient(x,y,x+w*.115,y-h*.082);
      trail.addColorStop(0,"#ffdcba");
      trail.addColorStop(1,"rgba(255,155,165,0)");
      ctx.globalAlpha = sin(time*2.51);
      ctx.strokeStyle = trail;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+w*.115,y-h*.082); ctx.stroke();
    }
  }
  for (const p of sparks.slice(0,w < 620 ? 16 : 34)) {
    const speed = .009 + .033*p.d;
    const x = ((p.x + speed*t + progress*.14*p.d)%1)*w;
    const y = (.53 + ((p.y + t*speed*.21 + progress*p.d*.4)%1)*.47)*h;
    const r = .7 + p.d * 2.4;
    ctx.globalAlpha = (.26 + .56*Math.abs(sin(t*.53 + p.s))) * sin(Math.PI*x/w);
    ctx.fillStyle = day ? "#fff6d6" : p.s > 3 ? "#ff8259" : "#ffda84";
    ctx.beginPath();
    ctx.ellipse(x,y,r*1.6,r*.48,-.62+.42*sin(p.s+t*.5),0,2*Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
