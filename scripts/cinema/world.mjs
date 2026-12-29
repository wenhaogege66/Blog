import * as T from "./three.module.min.js";
export {T};

const noise=`
float hash(vec2 p) {
  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float noise(vec2 p) {
  vec2 i=floor(p),s=fract(p);
  s=s*s*(3.-2.*s);
  return mix(mix(hash(i),hash(i+vec2(1,0)),s.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),s.x),s.y);
}
float skyFbm(vec2 p) {
  float f=0.,amp=.53;
  for(int j=0;j<7;j++){
    f+=amp*noise(p);
    p=mat2(.8,.6,-.6,.8)*p*2.04+vec2(38.42);
    amp*=.51;
  }
  return f;
}
`;

const skies=[
  ["#0b1236","#693499","#fa236d","#816bfa",.095],
  ["#491d9d","#fa2853","#ffaf63","#ffdf7f",.15],
  ["#365a88","#f9ab77","#fff4ca","#fff1bb",.065],
  ["#0c1339","#18647d","#3db1bc","#a4fffa",.107],
];

function sky(world,id) {
  const [high,middle,horizon,sun,size]=skies[id];
  const mat=new T.ShaderMaterial({
    defines:{SHOT:id},side:T.BackSide,depthWrite:false,
    uniforms:{topCol:{value:new T.Color(high)},midCol:{value:new T.Color(middle)},
      lowCol:{value:new T.Color(horizon)},starCol:{value:new T.Color(sun)},radius:{value:size},time:world.t},
    vertexShader:`
      varying vec3 ray;
      void main() {
        ray=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
        gl_Position.z=gl_Position.w*.99999;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform vec3 topCol, midCol, lowCol, starCol;
      uniform float radius,time;
      ${noise}
      void main(){
        vec3 dir=normalize(ray);
        vec2 q=dir.xy/max(.1,-dir.z);
        vec3 light=normalize(vec3(.28,.19,-1.));
        #if SHOT == 1
          light=normalize(vec3(.17,-.17,-1.));
        #elif SHOT == 2
          light=normalize(vec3(.33,.215,-1.));
        #elif SHOT == 3
          light=normalize(vec3(.244,.371,-1.));
        #endif
        float v=max(0.,dir.y);
        vec3 col=mix(midCol,topCol,smoothstep(.012,.6,v));
        col=mix(col,lowCol,exp(-abs(dir.y)*13.));
        float d=length(light-dir);
        vec2 uv=dir.xz/(max(.033,v)+.064)*1.18+vec2(.24*time,0.);
        float f=skyFbm(uv);
        float cover=smoothstep(.47,.76,f);
        float rim=smoothstep(.54,.73,skyFbm(uv+vec2(.0,.078)));
        #if SHOT == 0
          col=mix(col,col*vec3(.67,.14,.78),cover*.85);
          col+=vec3(1.,.05,.21)*clamp(cover-rim,.0,1.)*.68;
          col+=vec3(.04,.67,.89)*exp(-3.*length(dir-vec3(-.25,.09,-1.)));
        #elif SHOT == 1
          col=mix(col,vec3(.087,.014,.23),smoothstep(.49,.51,f)*.32);
          col+=vec3(1.,.16,.04)*smoothstep(.95,1.,sin(q.y*46.+time*.5))*.16;
        #elif SHOT == 2
          vec3 shadow=mix(vec3(.13,.067,.075),vec3(.58,.25,.132),exp(-1.7*d));
          col=mix(col,shadow,cover*.93);
          col+=vec3(2.3,1.45,.42)*clamp(cover-rim,0.,1.);
          col+=vec3(.86,.38,.12)*pow(1.-f,2.);
        #else
          col=mix(col,vec3(.023,.016,.076),cover*.84);
          col+=vec3(.35,.39,.51)*max(.0,rim-cover);
        #endif
        float cut=smoothstep(-.01,.01,radius-d);
        #if SHOT == 0
          cut*=step(.09,fract(dir.y*70.+.2));
        #endif
        #if SHOT == 3
          float craters=.7+.58*skyFbm(q*29.);
          col+=starCol*cut*1.37*craters;
          col+=vec3(.12,.94,.89)*exp(-13.*d);
        #else
          col+=starCol*cut*2.;
          col+=starCol*(.66*exp(-5.*d)+.88*exp(-19.*d));
        #endif
        #if SHOT == 3 || SHOT == 0
          vec2 pix=q*900.;
          col+=smoothstep(.998,1.,hash(floor(pix)))*smoothstep(.08,.44,v)*2.;
        #endif
        #if SHOT == 2 || SHOT == 3
          for(int i=0;i<5;i++){
            float layer=float(i);
            float x=atan(dir.x,-dir.z)*3.9+layer*8.12;
            float ridge=.098-layer*.025+.26*(skyFbm(vec2(x,16.7))-.45);
            ridge+=.045*sin(x*.7-.48*layer);
            #if SHOT == 3
              ridge+=.105;
            #endif
            vec3 mountains=mix(midCol*.7,topCol*.24,layer*.19);
            mountains=mix(mountains,lowCol,.34*exp(-3.*d)+.19*exp(-abs(ridge-dir.y)*15.));
            col=mix(col,mountains,smoothstep(ridge-.0005,ridge+.0005,2.*ridge-dir.y));
          }
        #endif
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const mesh=new T.Mesh(new T.SphereGeometry(300,48,32),mat);
  mesh.frustumCulled=false;
  mesh.renderOrder=-1000;
  world.scene.add(mesh);
}

function compositor(w,h,style,target) {
  const scene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const mat=new T.ShaderMaterial({
    defines:{SHOT:style},uniforms:{frame:{value:target.texture},size:{value:new T.Vector2(w,h)}},
    vertexShader:`varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 tex;
      uniform sampler2D frame;
      uniform vec2 size;
      ${noise}
      vec3 sceneAt(vec2 uv,float level){return textureLod(frame,uv,level).rgb;}
      void main(){
        vec2 uv=tex;
        vec2 delta=uv-.5;
        vec3 col=sceneAt(uv,0.);
        vec3 haze=vec3(0.);
        for(int j=1;j<=6;j++) {
          float level=float(j);
          vec3 tint=sceneAt(uv,level);
          haze+=max(tint-vec3(.28),vec3(0.))*.08;
        }
        #if SHOT == 1
          vec2 s=vec2(.003,0.);
          col.r=sceneAt(uv+s,0.).r;
          col.b=sceneAt(uv-s,0.).b;
          vec2 d=mat2(.84,.54,-.54,.84)*(uv*vec2(1920.,1080.))*.094;
          float a=length(fract(d)-.5);
          float l=dot(col,vec3(.24,.6,.16));
          col=mix(col,vec3(.023,.0029,.06),.38*(1.-smoothstep(.09,.35,l))*(1.-smoothstep(.12,.33,a)));
          col+=vec3(.023,.007,.009)*smoothstep(.38,.52,a);
          vec2 streak=(uv-vec2(.64,.49))*vec2(1.77,1.);
          float rays=noise(vec2(atan(streak.y,streak.x)*896.,.7));
          col+=vec3(.85,.18,.28)*smoothstep(.77,.98,rays)*smoothstep(.27,.94,length(streak))*.62;
          col+=haze*.55;
        #elif SHOT == 2
          col+=haze*.42;
          col=mix(col,col*vec3(1.05,.95,.86),.7);
        #else
          col+=haze*1.55;
          float fringe=dot(delta,delta)*.0045;
          col.r+=(sceneAt(uv+delta*fringe,0.).r-sceneAt(uv,0.).r)*.76;
          col.b+=(sceneAt(uv-delta*fringe,0.).b-sceneAt(uv,0.).b)*.76;
        #endif
        col*=1.04-.8*dot(delta,delta);
        col=max((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),vec3(0.));
        col=pow(col,vec3(.468));
        col+=(hash(floor(uv*size))-.5)*.0055;
        gl_FragColor=vec4(col,1.);
      }`,
  });
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
  return renderer=>renderer.render(scene,lens);
}

export function setup(style,w,h) {
  const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:"high-performance"});
  renderer.setSize(w,h,false);
  const target=new T.WebGLRenderTarget(w,h,{
    type:T.HalfFloatType, minFilter:T.LinearMipMapLinearFilter, generateMipmaps:true,samples:4,
  });
  const scene=new T.Scene();
  const lens=new T.PerspectiveCamera(60,w/h,.25,990);
  const t={value:0};
  const batches=new Map();
  const gable=new T.BufferGeometry();
  gable.setAttribute("position",new T.Float32BufferAttribute(
    [-1,1].flatMap(s=>[s*.5,0,-.5,s*.5,1,0,s*.5,0,.5,s*.5,0,.5,s*.5,1,0,s*.5,0,-.5]),3));
  gable.computeVertexNormals();
  const shapes={gable,
    block:new T.BoxGeometry(),sphere:new T.IcosahedronGeometry(.5,1),
    rough:new T.IcosahedronGeometry(.5,0),rod:new T.CylinderGeometry(.5,.5,1,9),
    cone:new T.ConeGeometry(.5,1,9),disk:new T.CylinderGeometry(.5,.5,1,40)
  };
  let index=34576+style;
  function rnd(min=0,max=1){
    index=16807*index%2147483647;
    return min+(max-min)*(index/2147483647);
  }
  const pick=array=>array[Math.floor(rnd(0,array.length))];
  const temp=new T.Object3D();
  function add(kind,xyz,dim,color,rotation=[0,0,0],emit=0){
    const key=kind+(emit?"Lit":"");
    if(!batches.has(key))batches.set(key,{shape:shapes[kind],emit,items:[]});
    temp.position.set(...xyz);
    temp.scale.set(...dim);
    temp.rotation.set(...rotation);
    temp.updateMatrix();
    const rgb=new T.Color(color);
    batches.get(key).items.push([temp.matrix.clone(),rgb.multiplyScalar(emit||1)]);
  }
  const box=(...args)=>add("block",...args);
  function segment(a,b,width,col,light=0) {
    const x=new T.Vector3(...a),y=new T.Vector3(...b);
    const delta=y.clone().sub(x);
    const mid=x.clone().lerp(y,.5);
    const r=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());
    const angles=new T.Euler().setFromQuaternion(r);
    add("block",mid.toArray(),[width,delta.length(),width],col,[angles.x,angles.y,angles.z],light);
  }
  function flush() {
    for(const {shape,emit,items} of batches.values()) {
      const mat=emit?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:true});
      const inst=new T.InstancedMesh(shape,mat,items.length);
      items.forEach(([matrix,color],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,color)});
      scene.add(inst);
    }
    batches.clear();
  }
  function lights(sky,ground,direct,vec,intensity=2) {
    scene.add(new T.HemisphereLight(sky,ground,1.55));
    const sun=new T.DirectionalLight(direct,intensity);
    sun.position.set(...vec);scene.add(sun);
  }
  function camera(pos,toward,fov,roll=0) {
    lens.position.set(...pos);
    lens.lookAt(...toward);
    lens.rotateZ(roll);
    lens.fov=fov;
    lens.updateProjectionMatrix();
  }
  const output=compositor(w,h,style,target);
  function paint(time) {
    t.value=time;
    renderer.setRenderTarget(target);
    renderer.render(scene,lens);
    renderer.setRenderTarget(null);
    output(renderer);
    return renderer.domElement;
  }
  const world={renderer,scene,lens,t,rnd,pick,add,box,segment,flush,lights,camera,paint};
  sky(world,style);
  return world;
}
