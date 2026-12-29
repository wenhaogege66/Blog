import type { FieldFrame } from "./field";
import { linkProgram } from "./gl-program";
import { projection } from "./projection";

// One instanced mesh pass per material. Every vertex follows from its
// index, so scrolling never rebuilds buffers or asks React to re-render.
const uniforms = `
uniform float clockT, travel, ratio;
uniform int scene, material;
uniform vec2 mouse, origin;
uniform float scale, portrait;
`;
const vertex=`#version 300 es
precision highp float;
precision highp int;
${uniforms}
out vec3 local, edge;
out vec2 uv, screen;
flat out float item;
const float TAU=6.28318530718;

mat2 turn(float a) {
  float c=cos(a),s=sin(a);
  return mat2(c,s,-s,c);
}
vec2 polar(float a) { return vec2(cos(a),sin(a)); }
float seed(float n) { return fract(sin(n*9.35+1.79)*4168.71); }

// Each pair of triangles forms a bevel between two hexagonal sections.
// Narrow tips are deliberately left open for the bright inner edge.
vec3 facet(int id) {
  const float radii[5]=float[5](.002,.33,.43,.36,.002);
  const float heights[5]=float[5](.76,.24,.025,-.15,-.76);
  int corner=id%6;
  int ring=id/36+int(corner==2||corner==3||corner==5);
  float side=float((id/6)%6)+float(corner==1||corner==4||corner==5);
  float phi=TAU*side/6.+(ring==2?.34:0.);
  vec2 xz=polar(phi)*radii[ring];
  return vec3(xz.x,heights[ring],xz.y);
}

vec3 shard(float k,float t) {
  vec3 p=facet(gl_VertexID);
  int c=gl_VertexID%3;
  edge=vec3(c==0,c==1,c==2);
  if (k==0. && scene==0) {
    p.xz=turn(t*.49+mouse.x*.61)*p.xz;
    p.yz=turn(.28+.18*cos(t*.51)-mouse.y*.32)*p.yz;
    p.xy=turn(-.33+.12*sin(t*.72)-travel*1.7)*p.xy;
    return p;
  }
  float id=k+1.;
  float a=seed(id)*TAU+t*(.17+seed(id+11.)*.16);
  float r=.83+seed(id+36.)*.82;
  p.yz=turn(t*1.1+id)*p.yz;
  p.xz=turn(t*1.4+id)*p.xz;
  p.xy=turn(a)*p.xy;
  if (scene==2) {
    float z=fract(seed(id*6.)+travel*.62);
    p*=.012+pow(seed(id+10.),5.)*.085;
    return p+vec3(polar(a*.7+id)*(.75+seed(id+21.)*.82),z*2.4-1.);
  }
  p*=.035+seed(id*5.)*.089;
  vec3 center=vec3(cos(a)*r,sin(a)*.34, sin(a)*r);
  center.xy=turn(.25+sin(id)*.4)*center.xy;
  return p+center;
}

vec3 orbit(float k,float u,float v,float t) {
  float a=u*TAU;
  if(scene==0) {
    float radius=1.+k*.136+(k==3.?.11:0.);
    vec3 p=vec3(polar(a)*(radius+v*.067),0.);
    float pitch=k==1.?.97:k==2.?-1.25:1.39;
    p.yz=turn(pitch+sin(t*.33+k)*.22+mouse.y*.25)*p.yz;
    p.xz=turn(mouse.x*.26+.24*cos(t*.4+k))*p.xz;
    p.xy=turn((k==1.?-.68:k==2.?.88:.3)+travel*2.+cos(t*.42+k)*.12)*p.xy;
    return p;
  }
  if(scene==1) {
    // A perspective corridor with slightly offset cyan and carmine rails.
    float d=fract(k/13.+travel*1.2);
    float angle=floor(6.*u)*TAU/6.;
    vec2 rail=mix(polar(angle),polar(angle+TAU/6.),fract(6.*u));
    rail=turn(.4+sin(d*3.9+t*.16)*.32+travel*.9+mouse.x*.11)*rail;
    rail+=mouse*vec2(.07,-.064)*(1.-d);
    return vec3(rail*(.41+.81*d+v*.068)+vec2(.26*(1.-d),.05*d),d*2.8-1.45);
  }
  if(scene==2) {
    // Machined brass rings and vernier scales, mounted on different axes.
    float radius=k<1.?.79:k<2.?.91:k<3.?1.:1.08;
    vec3 p=vec3(polar(a)*(radius+v*(k==1.?.041:.025)),0.);
    p.yz=turn(.23*sin(k+clockT*.28)+mouse.y*.09)*p.yz;
    p.xz=turn((k==3.?.82:.14)+cos(t*.36+k)*.22+mouse.x*.16)*p.xz;
    p.xy=turn(.27*k+travel*.63)*p.xy;
    return p;
  }
  // Three folded water ribbons. The offset across each cross section
  // turns with the current, exposing and concealing the reverse face.
  float x=u*2.6-1.3;
  float a0=x*3.9+t*.38+k*.54+mouse.x*.41;
  float twist=sin(a0*1.23+k*.12)*1.76+.42;
  float crest=.21*sin(a0)+.12*cos(1.51*a0)+.12*sin(2.1*x-t*.75);
  return vec3(x*ratio*.58/scale,
    (crest+v*cos(twist)*(.087+.024*k)+.096*k-mouse.y*.078)*.48,
    .49*cos(a0)+v*sin(twist)*.16);
}
void main() {
  item=float(gl_InstanceID);
  edge=vec3(0.);
  uv=vec2(0.);
  vec3 p;
  if (material==1) {
    p=shard(item,clockT);
  } else {
    float u=float(gl_VertexID/2);
    float v=float(gl_VertexID%2)*2.-1.;
    if(material==0) {
      uv=vec2(u*2.-1.,v);
      p=vec3(uv*2.,0.);
    } else {
      u/=192.;
      uv=vec2(u,v);
      p=orbit(item,u,v,clockT);
    }
  }
  local=p;
  float w=1.-.247*p.z;
  vec2 projected=(origin*vec2(2.,-2.)+vec2(-1.,1.))*w+2.*scale*p.xy/vec2(ratio,1.);
  gl_Position=vec4(projected,-p.z*.27,w);
  screen=projected*vec2(.5,-.5)/w+.5;
}
`;

const fragment=`#version 300 es
precision highp float;
precision highp int;
${uniforms}
in vec3 local, edge;
in vec2 uv, screen;
flat in float item;
out vec4 color;
const float TAU=6.28318530718;
const vec3 ice=vec3(.17,.96,1.);
const vec3 violet=vec3(.63,.29,1.);
const vec3 gold=vec3(1.,.67,.23);

float line(float x,float width){
  float aa=clamp(fwidth(x),.006,1.);
  return 1.-smoothstep(width,width+aa,abs(x));
}

void main() {
  float t=clockT;
  float k=item;
  float u=uv.x,v=uv.y;
  float alpha=1.;
  vec3 rgb=ice;
  if (material==0) {
    float r=length(uv);
    float shine=exp(-r*4.7)*(1.-smoothstep(.65,1.,r));
    shine+=.11*exp(-abs(v+u*.26)*84.)*(1.-smoothstep(.12,.97,abs(u)));
    alpha=shine*.82;
    rgb=mix(ice,violet,smoothstep(-.1,.12,u+v));
  } else if (material==1) {
    vec3 n=normalize(cross(dFdx(local),dFdy(local)));
    vec3 view=normalize(vec3(0.,0.,4.)-local);
    vec3 refl=reflect(-view,n);
    vec3 d=edge/max(fwidth(edge),vec3(.0001));
    float rim=1.-smoothstep(.12,1.05,min(d.x,min(d.y,d.z)));
    float angle=1.-abs(dot(view,n));
    float plane=dot(refl,vec3(2.5,5.,2.))+local.y*3.+t*.48;
    float strip=pow(.5+.5*sin(plane),13.);
    float spec=pow(.5+.5*cos(plane*2.2+local.x*6.),28.);
    if (scene==2) {
      vec3 patina=mix(vec3(.08,.027,.01),gold,smoothstep(-.54,1.,n.y+n.z*.37));
      rgb=patina*(.53+.57*strip)+vec3(1.,.38,.05)*rim*.71;
      alpha=.85*(1.-smoothstep(.43,.66,screen.x)*(1.-portrait));
    } else {
      float chroma=.5+.5*cos(3.8*refl.x+refl.z*2.+local.y*3.+t*.55);
      vec3 tint=mix(violet,ice,chroma);
      vec3 base=mix(vec3(.095,.018,.34),vec3(.015,.24,.5),.5+.5*refl.y);
      float band=.5+.5*sin(plane*1.3-local.z*8.+t*.35);
      rgb=base+tint*(.16+.52*band+strip*.82)+spec*.61+angle*angle*.3;
      rgb=mix(rgb,vec3(.82,.99,1.),rim*(.69+.19*strip));
      alpha=.94;
    }
  } else if(scene==0) {
    float s=u+(k==1.?-.063:.061)*t;
    float spark=pow(max(0.,cos(s*TAU*3.)),18.);
    float pulse=.36+.48*spark+.29*cos(10.*u+t+k);
    float core=line(v,.044+.051*max(pulse,0.));
    float inner=line(v+.51,.015)*step(.45,fract(s*15.));
    float rail=k==3.?step(.44,fract(s*104.))*step(abs(v),.23+.38*step(.85,fract(s*13.))):core+inner*.42;
    rgb=mix(ice,violet,.5+.5*sin(u*TAU+k*2.7+t*.47));
    if (k==3.) rgb=mix(ice,vec3(.86,1.,.32),spark);
    rgb+=core*(.2+.56*spark);
    alpha=(rail+.48*exp(-abs(v)*4.6)*(.28+spark))*(.73+.21*local.z+.28*pulse);
  } else if(scene==1) {
    float phase=fract(k/13.+travel*1.2);
    float s=u*6.+k*.18+travel*1.6;
    float split=smoothstep(.02,.12,abs(fract(s)-.51));
    float stroke=line(v,.058);
    float side=line(v-.36,.026);
    float glow=exp(-4.*abs(v));
    float bars=step(.91,fract(s*9.))*step(abs(v+.37),.25);
    rgb=mod(k,3.)==1.?ice:vec3(1.,.062,.27);
    rgb+=vec3(.29)*stroke+vec3(.06,.24,.34)*side;
    alpha=(.81*stroke+.48*side+.48*bars+glow*.42)*split*sin(phase*3.14159);
    // Fall off towards the subject and keep clear space behind the words.
    float windowMask=mix(1.-smoothstep(.37,.74,screen.x),smoothstep(-.37,-.18,screen.y-origin.y),portrait);
    float wordMask=1.-.72*(1.-smoothstep(.105,.23,abs(screen.y-origin.y)))*(1.-smoothstep(.32,.49,screen.x));
    alpha*=.62*windowMask*wordMask;
  } else if(scene==2) {
    float s=u+t*(k==1.?-.026:.021)+k*.234;
    float hot=pow(.5+.5*sin(s*TAU*4.),9.);
    float arc=step(.13,fract(s*6.));
    float tick=step(.75,fract(144.*s))*step(abs(v),.42+.46*step(.85,fract(12.*s)));
    float metal=k==1.?tick:line(v,.053)*arc+.5*line(v+.45,.054);
    if (k==3.) metal*=smoothstep(-.24,.55,local.z);
    rgb=mix(vec3(.81,.38,.082),vec3(1.,.92,.67),hot+.17);
    alpha=(.67*metal+.21*exp(-abs(v)*4.)*arc)*(.74+.42*hot+.24*local.z);
  } else {
    float flow=u*23.-t*.36+k;
    float streak=pow(.5+.5*sin(flow*.59+v*16.),5.);
    float froth=pow(.5+.5*sin(flow*3.8+v*42.),12.);
    float crest=line(v-.84,.032)+line(v+.75,.024);
    float sheen=pow(max(0.,cos(flow*.6)),12.);
    rgb=mix(vec3(.02,.25,.67),vec3(.21,1.,.85),.37+.41*sin(flow*.41+k)+v*.29);
    rgb+=.52*crest+vec3(.32,.46,.51)*sheen;
    alpha=(.28+.29*streak+.32*froth+.53*crest+.26*sheen)*(.8+.23*local.z)*(1.-smoothstep(.84,1.,abs(v)));
  }
  if (scene==2) alpha*=mix(1.,smoothstep(-.37,-.21,screen.y-origin.y),portrait);
  if (scene==3) {
    alpha*=mix(.78,1.,smoothstep(.62,.81,screen.y));
    alpha*=1.-.88*smoothstep(.61,.79,screen.x)*smoothstep(.82,.91,screen.y);
  }
  alpha=clamp(alpha,0.,1.);
  color=vec4(min(rgb,vec3(1.))*alpha,alpha);
}
`;

export function createSculptures(gl:WebGL2RenderingContext) {
  const program=linkProgram(gl,vertex,fragment);
  if (!program) return null;
  const [time,travel,ratio,scene,material,mouse,origin,scale,portrait]=
    ["clockT","travel","ratio","scene","material","mouse","origin","scale","portrait"]
      .map(name=>gl.getUniformLocation(program,name));
  return {
    draw(f:FieldFrame, motif:number) {
      const aspect=gl.drawingBufferWidth/gl.drawingBufferHeight;
      const pose=projection(f,gl.drawingBufferWidth/f.scale,gl.drawingBufferHeight/f.scale);
      gl.useProgram(program);
      gl.uniform1f(time,f.time);
      gl.uniform1f(travel,f.position);
      gl.uniform1f(ratio,aspect);
      gl.uniform1i(scene,motif);
      gl.uniform1f(portrait,pose.narrow?1:0);
      gl.uniform2f(mouse,f.x,f.y);
      gl.uniform2f(origin,pose.x,pose.y);
      gl.uniform1f(scale,pose.r);
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      if (motif===0) {
        gl.uniform1i(material,0);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,1);
      }
      if (motif===0||motif===2) {
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);
        gl.uniform1i(material,1);
        gl.drawArraysInstanced(gl.TRIANGLES,0,144,motif===0?14:60);
        gl.depthMask(false);
      }
      gl.uniform1i(material,2);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,386,motif===1?13:4);
      gl.depthMask(true);
      gl.disable(gl.DEPTH_TEST);
    },
    destroy() { gl.deleteProgram(program); },
  };
}
