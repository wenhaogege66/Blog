import { linkProgram } from "./gl-program";
import { createSculptures } from "./sculptures";
import { drawPrism } from "./prism-2d";
import { projection } from "./projection";

/** A travelling surface of light with a second, deeper layer of stars. */
export type FieldFrame = {
  time:number; x:number; y:number; scroll:number; position:number;
  beam:string; after:string; scene:string; scale:number;
};

const vertex = `#version 300 es
precision highp float;
uniform float time, progress, aspect, pixelRatio, columns, rows;
uniform int motif;
uniform vec2 pointer;
uniform vec3 tintA, tintB;
out vec4 tint;

float hashSeed(float n) { return fract(sin(n * 145.123 + 1.37) * 4621.892); }
void main() {
  float n = float(gl_VertexID);
  float grid = columns * rows;
  float seed = hashSeed(n);
  vec2 at;
  float power, size;
  vec3 tone;
  vec2 lens = vec2(pointer.x*0.5+0.5,pointer.y*0.5+0.5);
  if (n < grid) {
    // Every line is sampled in three dimensions. The camera advances
    // towards the nearest row as the visitor scrolls into the projects.
    float ix = mod(n,columns);
    float ixStage = (ix+fract(time*.72))/(columns-1.);
    float z = (floor(n/columns)+fract(time*1.25 + progress*18.))/rows;
    float falloff = sin(z*3.14159265);
    float depth = 1.0/(1.0+.78*z);
    float u = (ixStage-.5)*2.08;
    float wave = sin(u*5.1+z*3.7-time*.55)*.084 +
                 sin(u*8.-z*2.4+time*.7)*.043 +
                 sin(u*2.1+time*.34)*.076;
    at.x = .50 + (u+pointer.x*.046)*depth;
    at.y = .52 + (.50 + wave + pointer.y*.069)*depth + progress*(.05-z*.49);
    at.y += smoothstep(.0,.6,progress)*sin(z*3.7-time*.46+u*3.)*.12;
    vec2 diff = (at-lens)*vec2(aspect,1.);
    float radius = length(diff);
    at.y += .105*exp(-radius*6.)*sin(radius*23.-time*1.6);
    float peak = pow(.5+.5*cos(z*29.+u*3.2-time*.86),8.);
    power = (.46 + .56*peak + .24*seed) * pow(falloff,.82);
    power *= .8+.2*sin(u*1.8-time*.28);
    size = (1.43+peak*1.39+seed*.68)*pixelRatio*depth;
    tone = mix(tintA,tintB,smoothstep(-.4,.64,u+.24*sin(time*.32+z*3.)));
    tone += vec3(.18*peak);

    if (motif==1) {
      // Open hexagonal rings recede into the distance.
      float p = ixStage*6.;
      float a = floor(p)*1.04719755;
      vec2 p0 = vec2(cos(a),sin(a));
      vec2 p1 = vec2(cos(a+1.04719755),sin(a+1.04719755));
      float turn = .34 + sin(time*.25)*.05 + .17*z + pointer.x*.038;
      mat2 rotation = mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
      vec2 hexagon = (rotation*mix(p0,p1,fract(p))) / vec2(aspect,1.);
      at = vec2(.32+pointer.x*.021,.52+pointer.y*.028) + hexagon*(.21 + z*z*.84 + progress*.45);
      float ink = pow(.5+.5*cos(z*48.),7.);
      power = (.042+.55*ink)*falloff*(1.-smoothstep(.23,.71,at.x));
      size = pixelRatio*(1.24+ink*1.95+seed);
      tone = mix(tintA,tintB,step(0.,sin(z*22.)));
    }
    if (motif==2) {
      // Warm cinders drift upward over the lower edge.
      float age = fract(hashSeed(n+1.)+time*(.025+.038*seed)+progress*.38);
      float wind = seed*6.28+age*4.;
      at = vec2(hashSeed(n+5.)+.043*sin(wind)+age*(.065+.07*pointer.x),1.-age*age*.96);
      size = pixelRatio*(.7+2.9*pow(seed,7.))*(1.-age*.62);
      power = sin(age*3.14159)*(.23+.7*peak)*(1.-smoothstep(.15,.53,age));
      power *= .45+.55*pow(seed,4.);
      tone = mix(vec3(1.,.24,.025),vec3(1.,.9,.5),seed);
    }
    if (motif==3) {
      // Sweeps of water, with highlights along the crests.
      float current = u*4.4-z*1.62+time*.33;
      float crest = sin(current)*.094 + .05*cos(current*1.6);
      at.y = .91+crest+sin(z*4.2+u)*.065+pointer.y*.036-progress*(.27+.12*z);
      at.x += .053*sin(z*6.3+time*.4);
      float foam = pow(abs(sin(19.*z+u*.79+time*.24)),12.);
      power = falloff*(.24+.63*foam);
      size = pixelRatio*(1.3+1.7*foam);
      tone = mix(vec3(.016,.38,.63),tintA,foam);
    }
  } else {
    float age = fract(hashSeed(n+4.)+time*.019+progress*.36);
    float d = .15+age*1.3;
    vec2 p = vec2(hashSeed(n+19.2),hashSeed(n+.1)) - .5;
    at = .5 + p*2.4*d + vec2(.01*sin(time*.22+seed*6.),-.014*time*.06);
    at += pointer*vec2(.052,.036)*d;
    at.y = fract(at.y + 1.);
    float shine = .5+.5*sin(seed*402.+time*(1.+d));
    size = pixelRatio*(.9+2.6*pow(seed,4.))*(.65+d*.52);
    power = (sin(age*3.14159)*(.19+.52*shine))*mix(1.,.39,smoothstep(.4,.8,at.x));
    tone = mix(vec3(1.),mix(tintA,tintB,seed),.84);
    if (motif==2) {
      at.y = fract(at.y + 1. - time*.017);
      tone = mix(vec3(1.,.65,.24),vec3(1.,.97,.84),seed);
    }
  }
  gl_Position = vec4(at.x*2.-1.,1.-at.y*2.,0.,1.);
  gl_PointSize = max(size,1.);
  tint = vec4(tone,power);
}`;

const fragment = `#version 300 es
precision mediump float;
in vec4 tint;
out vec4 color;
void main() {
  float radius=distance(gl_PointCoord,vec2(.5));
  float alpha=(1.-smoothstep(.16,.5,radius))*tint.a;
  color=vec4(tint.rgb*alpha,alpha);
}`;

type Painter = { draw(frame:FieldFrame):void; destroy():void };

function webGLField(gl:WebGL2RenderingContext):Painter | null {
  const program=linkProgram(gl,vertex,fragment);
  if (!program) return null;
  const sculptures=createSculptures(gl);
  if (!sculptures) { gl.deleteProgram(program); return null; }
  (gl.canvas as HTMLCanvasElement).dataset.depth="true";
  gl.enable(gl.BLEND);
  const loc=(name:string)=>gl.getUniformLocation(program,name);
  const [clock,travel,aspect,ratio,cols,rows,mouse,c1,c2] =
    ["time","progress","aspect","pixelRatio","columns","rows","pointer","tintA","tintB"].map(loc);
  const style=loc("motif");
  const color=(uniform:WebGLUniformLocation|null,hex:string)=>{
    const rgb=parseInt(hex.slice(1),16);
    gl.uniform3f(uniform,(rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255);
  };
  let scene = "", motif=0;
  const canvas=gl.canvas as HTMLCanvasElement;
  return {
    draw(f) {
      const w=canvas.width,h=canvas.height;
      if (w===0 || h===0) return;
      const ratioValue=f.scale;
      const columns=Math.min(430,Math.max(130,Math.floor(w/ratioValue/3.9)));
      const lines=w/h<.85?36:56;
      gl.viewport(0,0,w,h);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.blendFunc(gl.ONE,gl.ONE);
      gl.uniform1f(clock,f.time);
      gl.uniform1f(travel,f.scroll);
      gl.uniform1f(aspect,w/h);
      gl.uniform1f(ratio,ratioValue);
      gl.uniform1f(cols,columns);
      gl.uniform1f(rows,lines);
      gl.uniform2f(mouse,f.x,f.y);
      if (f.scene!==scene) {
        scene=f.scene;
        motif=["edge","spider","titan","blade"].indexOf(scene);
        gl.uniform1i(style,motif);
        color(c1,f.beam);
        color(c2,f.after);
      }
      gl.drawArrays(gl.POINTS,0,columns*lines+columns*6);
      sculptures.draw(f,motif);
    },
    destroy() { sculptures.destroy(); delete canvas.dataset.depth; gl.deleteProgram(program); },
  };
}

// Low-power path for browsers without WebGL 2.
function canvasField(ctx:CanvasRenderingContext2D):Painter {
  const {sin,cos}=Math;
  ctx.canvas.dataset.prism="true";
  return {
    draw(frame) {
      const {time:t,scroll,x,y,beam,after,scene}=frame;
      const {width:w,height:h}=ctx.canvas;
      if(!w||!h)return;
      const pose=projection(frame,w/frame.scale,h/frame.scale);
      ctx.clearRect(0,0,w,h);
      for(let i=0;i<400;i++){
        const z=.1+((i*.616+t*.028+scroll*.5)%1);
        ctx.globalAlpha=(.49+.22*sin(i*4+t))*sin((z-.1)*Math.PI);
        ctx.fillStyle=i%3?beam:after;
        ctx.fillRect(w*(.5+z*(sin(i*4.6)+x*.062)),h*(.5+z*(cos(i*1.5)+y*.04)),z*2.2,z*2.2);
      }
      if (scene==="titan") {
        ctx.fillStyle=after;
        for(let j=0;j<450;j++) {
          const age=(j*.357+t*.05+scroll*.3)%1;
          ctx.globalAlpha=.66*(1-age);
          const radius=(j%4+1)*.49;
          ctx.fillRect(w*((j*.161+.026*sin(age*2.+j)+x*.02+1)%1),h*(1-age*age*.44),radius,radius);
        }
        ctx.globalAlpha=1;
        return;
      }
      if(scene==="spider") {
        ctx.lineWidth=Math.max(w*.00114,1.2);
        ctx.setLineDash([43,4,12,6]);
        for(let i=0;i<16;i++) {
          const z=(i/16+t*.011+1+frame.position*.94)%1;
          ctx.strokeStyle=i%2===0?beam:after;
          ctx.globalAlpha=.53*sin(Math.PI*z);
          ctx.beginPath();
          for(let j=0;j<7;j++) {
            const a=j*Math.PI/3+.21+z*.24+.16*sin(t*.29);
            const size=pose.r*(.52+1.31*z);
            ctx.lineTo(w*(pose.x+x*.019)+cos(a)*h*size,h*(pose.y+y*.013+sin(a)*size));
          }
          ctx.stroke();
        }
        ctx.globalAlpha=1;
        return;
      }
      const band=ctx.createLinearGradient(0,0,w,h);
      band.addColorStop(0,beam);band.addColorStop(1,scene==="blade" ? "#208bd5":after);
      ctx.strokeStyle=band;
      ctx.setLineDash([1.5,5]);
      ctx.lineWidth=Math.max(1.3,w*.00112);
      for (let i=0;i<30;i++) {
        const depth=1/(1+i*.026);
        ctx.globalAlpha=.63*sin(Math.PI*i/30);
        ctx.beginPath();
        for(let j=0;j<=130;j++){
          const a=j/130;
          const wave=sin(a*9+i*.098-t*.55+x*.1)*.083+sin(a*17-i*.04+t*.6)*.05;
          const line=scene==="blade" ? pose.y+.069*sin(a*9+i*.106+t*.55)+wave*.5 :
            .52+(.46+wave+y*.06)*depth-scroll*i*.016;
          ctx.lineTo(a*w,h*line);
        }
        ctx.stroke();
      }
      ctx.globalAlpha=1;
      if(scene==="edge") drawPrism(ctx,frame);
    },
    destroy() { delete ctx.canvas.dataset.prism; },
  };
}

export function createField(canvas:HTMLCanvasElement):Painter|null {
  const gl=canvas.getContext("webgl2",{alpha:true,antialias:false,powerPreference:"low-power",preserveDrawingBuffer:true});
  if (gl) {
    const painter=webGLField(gl);
    if (painter) return painter;
    // A canvas is bound to one context type. If a driver rejects the shader,
    // draw the fallback on a new surface in the same position.
    const other=document.createElement("canvas");
    other.className=canvas.className;
    other.setAttribute("aria-hidden","true");
    const fallback=other.getContext("2d");
    if(!fallback) return null;
    canvas.after(other);
    const lights=canvasField(fallback);
    return {
      draw(frame) {
        if(other.width!==canvas.width) other.width=canvas.width;
        if(other.height!==canvas.height) other.height=canvas.height;
        lights.draw(frame);
      },
      destroy(){ lights.destroy(); other.remove(); },
    };
  }
  const ctx=canvas.getContext("2d");
  return ctx ? canvasField(ctx) : null;
}
