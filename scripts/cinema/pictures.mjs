import {T,setup} from "./world.mjs";

const TAU=Math.PI*2;
const identity=[0,0,0];

function city(world,comic) {
  const {scene,box,add,segment,rnd,pick,camera}=world;
  const streets=[];
  const lights=comic?["#64e6ff","#ff0553","#fb204c","#ff583e"]:["#ff136d","#fb0292","#25f8ff","#64ceff","#ffc18c"];
  const accents=comic?["#fb1156","#2ee5ff","#3219f0"]:["#12f6ff","#ff245b","#b868ff"];
  scene.fog=new T.FogExp2(comic?0xea2b61:0x382787,comic?.004:.0042);
  world.lights(comic?0xa4abff:0x3493ff,comic?0xd31872:0x5c0779,comic?0xff384c:0xfd2eb0,[24,30,-80],2.1);
  function tower(x,z,w,h,d,z0=0,up=1,main=false) {
    const y=z0+up*h*.5;
    const top=z0+up*h;
    const seed=rnd()*43;
    const baseColor=comic?pick(["#1f1646","#341746","#14266f","#e21948","#080f35","#331157"]):pick(["#07133a","#13123b","#0d1130","#111331","#012645"]);
    const col=pick(lights);
    streets.push({x,y,z,w,h,d,seed,baseColor,col});
    if(z<-170 && !main)return;
    const outline=comic?pick(accents):col;
    for(let i=0;i<2;i++){
      const x0=x+w/2*(i?1:-1);
      box([x0,y,z+d*.5],[comic?.25:.15,h,.19],outline,identity,comic?.83:rnd(.17,1.24));
    }
    const led=main?4:Math.floor(rnd(0,4));
    for(let i=0;i<led;i++){
      const y0=top-up*(i*.67+1.44);
      box([x,y0,z],[w+.18,.12,d+.18],col,identity,rnd(.92,2.36));
    }
    for(let i=0;i<(main?6:2);i++){
      const roofH=rnd(1,5);
      box([x+rnd(-.27,.27)*w,top+up*roofH*.5,z+rnd(-.25,.25)*d],[rnd(.08,.37)*w,roofH,d*.22],baseColor);
    }
    if(rnd()>.39||main){
      const mast=rnd(4,20);
      add("rod",[x,top+up*mast*.5,z],[.29,mast,.29],baseColor);
      add("sphere",[x,top+up*mast,z],[.54,.54,.54],pick(lights),identity,4);
      box([x,top+up*mast*.67,z],[.085,mast*.6,.08],outline,identity,3);
    }
    if(!comic && rnd()>.18) {
      const ymid=top-up*rnd(.1,.7)*h;
      const code=pick(accents);
      const long=rnd(.19,.61)*h;
      const signX=x+pick([1,-1])*rnd(.22,.48)*w;
      box([signX,ymid,z+d*.5+.09],[w*.107,long,.14],code,identity,rnd(.76,2.4));
      for(let j=0;j<14;j++) {
        if(rnd()>.36) box([signX,ymid+long*(j-7)/14,z+d*.5+.19],[w*.13,long*.014,.12],baseColor);
      }
    }
  }
  if(!comic) {
    box([0,-7,-80],[520,8,600],"#081032");
    for(let z=15;z>-365;z-=17.5){
      for(let side of [1,-1])for(let k=0;k<10;k++){
        const x=side*(22+18.4*k)+rnd(-2,2)+Math.sin(z*.026)*4;
        const top=rnd(17,68)+k*2+rnd(0,24);
        tower(x,z+rnd(-2,2),rnd(8,16),top,rnd(8,16));
      }
    }
    // A tower built up in tiers stands beyond the violet of the boulevard.
    for(let i=0;i<4;i++)tower(34,-98,14-i*2,30-i*3,14-i*2,39+i*20,1,true);
    for(let i=0;i<3;i++){
      const torus=new T.Mesh(new T.TorusGeometry(17-i*1.4,.18,6,84),
        new T.MeshBasicMaterial({color:new T.Color(i===1?0xfe0c80:0x23ffff).multiplyScalar(4)}));
      torus.position.set(34,97+i*1.1,-98);torus.rotation.x=Math.PI*.5+.07;scene.add(torus);
    }
    for(let sx of [-1,1]){
      box([sx*9,18,-76],[5,2,360],"#151539");
      for(let k=0;k<4;k++){
        const rail=[sx*(6.58+k*1.5),19,-76];
        box(rail,[.15,.3,360],k<2?"#fd1471":"#62f2ff",identity,3);
      }
      for(let z=25;z>-235;z-=15) {
        box([sx*9,9,z],[1.2,17,1.6],"#122143");
        box([sx*11,22,z],[.16,7,.16],"#0a0421");
        box([sx*11,25.4,z],[.28,.35,1.68],"#ffac50",identity,7);
      }
    }
  } else {
    for(let z=26;z>-245;z-=19){
      for(let s of [-1,1]){
        for(let i=0;i<6;i++){
          const x=s*(26+i*16)+rnd(-2,2);
          tower(x,z+rnd(-3,3),rnd(8,14),rnd(26,123),rnd(10,18),-64);
        }
        for(let roof of [-1,1]){
          tower(s*rnd(6,15),z-5,rnd(9,16),rnd(31,65),rnd(12,17),roof*95,-roof);
        }
      }
    }
    for(let j=0;j<72;j++){
      const a=rnd(0,TAU),r=rnd(17,32),cx=r*Math.cos(a),cy=r*Math.sin(a);
      const dz=rnd(-170,11);
      const length=rnd(7,50);
      segment([cx,cy,dz],[cx+.27,cy,dz+length],rnd(.028,.14),pick(lights),rnd(.84,2.4));
    }
  }
  const shader=new T.ShaderMaterial({
    defines:{INK:comic?1:0},uniforms:{fogTint:{value:scene.fog.color},time:world.t},
    vertexShader:`
      attribute vec3 dims,night;
      attribute float id;
      varying vec2 st;
      varying vec3 base,light,side;
      varying float d,k;
      void main() {
        vec4 pos=modelViewMatrix*instanceMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*pos;
        st=uv*(abs(normal.z)>.5?dims.xy:dims.zy);
        side=normal; d=-pos.z;
        k=id; base=instanceColor; light=night;
      }
    `,
    fragmentShader:`
      varying vec2 st;
      varying vec3 base,light,side;
      varying float d,k;
      uniform vec3 fogTint;
      uniform float time;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*49740.51);}
      void main(){
        vec2 x=st*vec2(1.33,.61);
        float seed=hash(floor(x)+k);
        vec2 cell=fract(x);
        float sideLight=.48+.48*side.x;
        float frame=step(.17,cell.x)*step(.37,cell.y)*step(cell.y,.86);
        float panel=step(.3,fract(x.x/4.))*step(.4,fract(x.y/8.));
        vec3 tint;
        #if INK==1
          vec3 paint=mix(base,vec3(.003,.001,.023),.52);
          tint=mix(paint,vec3(.89,.006,.069),sideLight*.52);
          if(side.x>0.)tint=base*1.21;
          tint*=.71+.29*step(.2,fract(x.x/4.));
          tint=mix(tint,light*.18,frame*.42);
          tint+=light*step(.90,seed)*frame*.59;
        #else
          float pattern=hash(vec2(k,floor(x.y)));
          float amount=step(.58+pattern*.29,seed);
          float on=frame*amount;
          vec3 glass=base*(1.+.28*sin(st.y))+.05*light*sideLight;
          vec3 tube=mix(light,vec3(1.,.83,.53),step(.89,hash(floor(x/6.))));
          tint=glass*(.5+.5*panel)+tube*on*(.41+seed*.46);
          tint+=light*step(.98,fract(x.y/10.))*step(.6,pattern)*.52;
        #endif
        if(abs(side.y)>.5)tint=mix(base,light,.021);
        float f=1.-exp(-pow(max(0.,d-12.)*.0056,1.68));
        gl_FragColor=vec4(mix(tint,fogTint,f),1.);
      }
    `
  });

  const geo=new T.BoxGeometry();
  const inst=new T.InstancedMesh(geo,shader,streets.length);
  const obj=new T.Object3D();
  for(const [i,b] of streets.entries()){
    obj.position.set(b.x,b.y,b.z);obj.scale.set(b.w,b.h,b.d);obj.updateMatrix();
    inst.setMatrixAt(i,obj.matrix);inst.setColorAt(i,new T.Color(b.baseColor));
  }
  geo.setAttribute("dims",new T.InstancedBufferAttribute(new Float32Array(streets.flatMap(b=>[b.w,b.h,b.d])),3));
  geo.setAttribute("night",new T.InstancedBufferAttribute(new Float32Array(streets.flatMap(b=>new T.Color(b.col).toArray())),3));
  geo.setAttribute("id",new T.InstancedBufferAttribute(new Float32Array(streets.map(b=>b.seed)),1));
  scene.add(inst);
  const sparks=[];
  const colors=comic?["#fff2bd","#5effff","#fd2867"]:["#29ffd8","#ff1d76","#8abaff"];
  for(let i=0;i<(comic?145:110);i++) {
    const g=new T.BoxGeometry(1,1,1);
    const mat=new T.MeshBasicMaterial({color:new T.Color(pick(colors)).multiplyScalar(2.7)});
    const m=new T.Mesh(g,mat);
    const speed=rnd(.4,2);
    if(comic){
      m.scale.set(rnd(.03,.16),rnd(.18,.65),.025);
      const a=rnd(0,TAU),r=rnd(8,29);
      m.position.set(Math.cos(a)*r,Math.sin(a)*r,rnd(-121,13));
      sparks.push(t=>m.rotation.set(t*speed*5,i+t*7,i+t*3));
    }else{
      m.scale.set(rnd(2,12),rnd(.08,.22),.15);
      const a=rnd(-138,75);
      m.position.set(a,rnd(42,101),rnd(-207,-35));
      sparks.push(t=>m.position.x=a+speed*t*47);
    }
    scene.add(m);
  }
  return t=>{
    for(const spark of sparks)spark(t);
    if(comic) camera([-4+8*t,5-8*t,21-t*77],[-18+12*t,-11+22*t,-66-t*60],73,.42-t*1.33);
    else camera([-7+9*t,47+t*17,22-56*t],[-2,60+t*17,-84-t*42],65,-.08+.17*t);
  };
}


// A town built along a curved viaduct. The camera rises from the roof-line
// to the heights, where clouds catch the last sunlight.
function terrace(world) {
  const {scene,box,add,segment,rnd,pick,camera}=world;
  scene.fog=new T.FogExp2(0xc47e58,.0068);
  world.lights(0xfdd4bf,0x9781a8,0xffda8a,[52,12,-27],3.4);
  const plasters=["#b78267","#af8765","#dec39b","#a37d64","#d6a079","#9f7150"];
  const roofs=["#89331a","#802420","#702d24","#6a342b","#983720","#b14d28"];
  const stones=["#9e7761","#967863","#a38770","#ae876f","#876f60","#8e6f60"];
  const shade="#392229";
  function home(x,z,w,d,h,base) {
    const wall=pick(plasters),cap=pick(roofs),top=base+h;
    box([x,base+h*.5,z],[w,h,d],wall);
    box([x,top-.4,z],[w+.15,.2,d+.14],shade);
    const k=rnd(.46,.68);
    const rise=d*.5*Math.tan(k);
    add("gable",[x,top,z],[w,rise,d],wall);
    for(const s of [-1,1]){
      const b=d*.5/Math.cos(k)+.35;
      box([x,top+rise*.51,z+s*d*.25],[w+.65,.29,b],cap,[s*k,0,0]);
      box([x,top-.08,z+s*(d*.5+.13)],[w+.68,.19,.24],shade);
      if(z>-52) {
        const n=Math.floor(w/.49);
        for(let i=1;i<n;i++)box([x-w*.5+i*w/n,top+.16+rise*.51,z+s*d*.25],[.051,.065,b-.16],"#683725",[s*k,0,0]);
      }
    }
    box([x,top+rise+.08,z],[w+.72,.28,.36],"#743121");
    if(z<-91)return;
    for(let j=0;j<h/3-1;j++) {
      let floor=top-j*3;
      box([x,floor-2.66,z],[w+.15,.125,d+.15],"#78503f");
      for(let i=0;i<Math.floor(w/2);i++){
        const cx=x-w*.5+1.2+2*i;
        box([cx,floor-1.57,z+d*.5],[.83,1.44,.105],shade);
        box([cx,floor-2.3,z+d*.5],[1.05,.1,.27],"#c5987a");
        if(rnd()>.74) box([cx,floor-1.63,z+d*.5+.095],[.48,.94,.08],"#ffbb44",identity,1.76);
      }
      for(const side of [-1,1])for(let j=0;j<Math.floor(d/2.5);j++){
        box([x+side*w/2,floor-1.66,z-d*.5+1.23+j*2.5],[.17,1.32,.84],shade);
      }
    }
    const x0=x+w*rnd(-.36,.36);
    box([x0,top+rise,z+.21],[.94,2.65,.93],"#995f4b");
    box([x0,top+rise+1.34,z+.21],[1.14,.26,1.16],shade);
  }
  function pine(x,z,h,base){
    const w=rnd(.84,1.62);
    add("cone",[x,base+h*.58,z],[w,h,w],pick(["#475038","#443830","#555637","#616139"]));
  }
  for(let z=16;z>=-152;z-=10){
    for(let i=-14;i<=14;i++){
      const x=i*11+rnd(-.41,.41);
      const hill=4.2*Math.sin((x-z)*.068)+.055*(-z)+Math.sin(x*.14)*.84;
      if(Math.abs(x+5*Math.sin(z*.025))<5 ||rnd()<.058){
        for(let k=0;k<4;k++)pine(x+rnd(-3,3),z+rnd(-4,4),rnd(5,16),hill-2);
        continue;
      }
      home(x,z,rnd(7.5,10.6),rnd(6.5,8.7),rnd(6.,14.),hill);
    }
  }
  box([0,-4,-60],[380,6,315],"#827451");
  for(let i=-16;i<=16;i++) {
    const angle=i*.087;
    const x=Math.sin(angle)*191,z=45-Math.cos(angle)*191;
    const top=38+Math.sin(angle*4)*3.;
    box([x,top*.5,z],[17.9,top,11],pick(stones),[0,-angle,0]);
    for(let j=0;j<7;j++){
      box([x,top-1.04-j*5,z],[17.9,.34,11.45],"#5e5144",[0,-angle,0]);
    }
    for(const dx of [-7,-3.5,0,3.5,7]){
      box([x+dx*Math.cos(angle),top+.75,z+dx*Math.sin(angle)],[1.66,1.62,10.9],pick(stones),[0,-angle,0]);
    }
    if(i%3===0) {
      add("rod",[x,top*.5+3,z],[18,top+6,18],"#967868");
      add("rod",[x,top+5,z],[21,3,21],"#735949");
      add("cone",[x,top+10,z],[21,10,21],"#673d36");
    }
  }
  for(const [x,z,h] of [[38,-80,48],[32,-74,34],[-44,-103,46],[112,-93,45],[-24,-41,32]]){
    const size=h*.177;
    box([x,h*.5,z],[size,h,size],"#ad8063");
    for(let j=0;j<3;j++) {
      const y=h-j*3.3;
      box([x,y,z],[size+1.1,.49,size+1.1],shade);
      for(const sign of [-1,1])box([x+sign*size*.21,y-1.55,z+size*.5],[size*.23,2.45,.21],shade);
    }
    add("cone",[x,h+size*1.29,z],[size*1.74,size*2.6,size*1.74],"#58424a",[0,.26,0]);
    segment([x,h+size*2,z],[x,h+size*3.01,z],.18,shade);
    if(x===38){
      add("disk",[x,h-5,z+size*.5+.21],[size*.71,.36,size*.71],"#f4cc9a",[Math.PI/2,0,0]);
      segment([x,h-5,z+size*.5+.53],[x+.68,h-3.4,z+size*.5+.53],.21,shade);
      segment([x,h-5,z+size*.5+.54],[x-1.48,h-4.49,z+size*.5+.54],.19,shade);
    }
  }
  // A flock banks across the ridge at different depths. Wing hinges follow
  // a periodic stroke while the body travels independently.
  const flock=[];
  const wing=new T.BufferGeometry();
  wing.setAttribute("position",new T.Float32BufferAttribute([0,0,.15,.46,.14,-.07,1.15,-.14,.24,.46,.14,-.07,.33,.052,.37,1.15,-.14,.24,0,0,.15,.33,.052,.37,.46,.14,-.07],3));
  const feather=new T.MeshBasicMaterial({color:0x241815,side:T.DoubleSide});
  for(let i=0;i<43;i++) {
    const x=rnd(-60,16),y=rnd(47,63),z=rnd(-128,-34);
    const group=new T.Group();
    const speed=rnd(15,27);
    const left=new T.Mesh(wing,feather),right=new T.Mesh(wing,feather);
    right.scale.x=-1;
    group.add(left,right);
    group.rotation.y=rnd(.3,1.2);
    scene.add(group);
    flock.push(t=>{
      group.position.set(x+t*speed,y+Math.sin(t*2.7+i)*1.89,z+t*18);
      left.rotation.z=.62*Math.sin(i+17*t);
      right.rotation.z=-left.rotation.z;
      group.rotation.x=.08*Math.cos(t*17.+i);
    });
  }
  return t=>{
    flock.forEach(update=>update(t));
    camera([-7+t*14,24+21*t,15-41*t],[8,32-4*t,-100],60+t*4,-.044+.108*t);
  };
}


// A lantern path across a lake. A second view of the actual scene provides
// the rippling reflection of the gates, mountains and lights on the water.
function shrine(world) {
  const {scene,renderer,box,add,segment,rnd,pick,camera,lens}=world;
  scene.fog=new T.FogExp2(0x13526b,.018);
  world.lights(0x76ddff,0x913579,0x5bdcfa,[45,43,-87],2.8);
  const red="#ba1a23",black="#121226",gold="#dc924a",wood="#481f2d";
  const lit="#ff8b31",panels="#ffca72";
  function gate(x,z,s){
    for(const i of [-1,1]){
      const dx=x+i*4.76*s;
      add("rod",[dx,6*s,z],[1.07*s,12*s,1.07*s],red,[0,0,i*.043]);
      add("rod",[dx+i*.2*s,1.37*s,z],[1.28*s,2.74*s,1.28*s],black);
      for(const y of [2.72,3.08,10.32])add("rod",[dx+i*.14*s,y*s,z],[1.19*s,.13*s,1.19*s],gold,identity,.69);
    }
    for(const [height,w,d,c] of [[9.17,14.7,.56,red],[11.25,16,.94,red],[11.96,16,.59,black],[12.34,16,.16,gold]]){
      for(let j=-6;j<=6;j++){
        const dx=w*j/13;
        box([x+dx*s,(height+Math.pow(Math.abs(j)/6,3)*(height>10?.84:0))*s,z],[s*w/12.4,d*s,1.11*s],c,[0,0,height>10?.027*j*Math.abs(j)*.38:0]);
      }
    }
    box([x,10.3*s,z],[1.39*s,2*s,1.28*s],black);
    box([x,10.3*s,z+.65*s],[.91*s,1.56*s,.026*s],gold,identity,1.36);
    for(let i=-11;i<=11;i++){
      const a=i*.396,b=a+.41;
      const y=7.83+Math.pow(a/4.6,2)*1.02;
      segment([x+a*s,y*s,z],[x+b*s,(7.83+Math.pow(b/4.6,2)*1.02)*s,z],.079*s,"#ddae64",.62);
      if(i%3===0)box([x+a*s,(y-.31)*s,z],[s*.21,s*.72,s*.03],"#fcdcb7",[0,0,.19],1.);
    }
  }
  function lantern(x,y,z,s){
    const p=(j)=>[x,y+s*j,z];
    add("rod",p(0),[.11*s,s*2.16,.11*s],wood);
    add("sphere",p(1.46),[.73*s,.93*s,.73*s],lit,identity,3.4);
    for(let k=0;k<6;k++) {
      const a=k*TAU/6;
      box([x+.272*s*Math.cos(a),y+1.46*s,z+.272*s*Math.sin(a)],[.023*s,.78*s,.028*s],black);
    }
    for(const j of [1.047,1.92])add("rod",p(j),[.5*s,.097*s,.5*s],black);
    add("cone",p(2.073),[1.12*s,.29*s,1.12*s],"#29192b");
    add("sphere",p(2.25),[.14*s,.13*s,.14*s],panels,identity,2);
  }
  for(let i=0;i<90;i++){
    const z=24-i*.84;
    box([-3,.46,z],[5.38,.24,.8],rnd()>.5?"#382534":"#533346",[0,rnd(-.011,.011),0]);
    for(const sign of [-1,1]) {
      if(i%4===0)box([-3+2.52*sign,.85,z],[.21,2.28,.23],red);
      if(i%8===0)lantern(-3+2.58*sign,1.24,z,.89);
    }
  }
  for(const sign of [-1,1]) {
    for(const y of [1.63,1.08])box([-3+2.53*sign,y,-13.4],[.19,.15,76],red);
    box([-3+2.53*sign,1.78,-13.4],[.2,.038,76],gold,identity,.95);
  }
  gate(-3,-18,1.06);
  gate(-3,-32,.88);
  gate(-3,-49,.81);
  for(const [x,z,s] of [[19,-50,1.09],[36,-41,.58],[-36,-52,1.56]]) {
    for(let i=0;i<5;i++){
      const y=(3.5+3.4*i)*s,r=(8.5-i*.83)*s;
      add("rod",[x,y,z],[r*.87,4.16*s,r*.87],wood);
      for(let a=0;a<12;a++) {
        const rr=r*.418;
        box([x+rr*Math.cos(a*TAU/12),y+.62*s,z+rr*Math.sin(a*TAU/12)],[r*.11,.73*s,r*.11],panels,identity,1.29);
      }
      add("cone",[x,y+2.7*s,z],[r*1.65,3.1*s,r*1.64],black);
      add("rod",[x,y+1.22*s,z],[r*1.63,.156*s,r*1.63],"#874231");
    }
    add("rod",[x,21*s,z],[.22*s,6*s,.22*s],gold);
    add("sphere",[x,24.24*s,z],[.46*s,.57*s,.46*s],gold,identity,2);
  }
  const pinks=["#de4684","#e76db6","#9750ab","#641c60","#ea567d"];
  for(let i=0;i<165;i++) {
    const sign=pick([-1,1]);
    const x=sign*rnd(22,75),z=rnd(-85,12),h=rnd(5,25);
    add("rough",[x,-1.09,z],[22,rnd(4,9),20],black);
    add("rod",[x,h*.5,z],[.78,h,.78],"#121324");
    for(let k=0;k<3;k++)add("cone",[x,h*(.67+.21*k),z],[7.5-1.25*k,h*.66,7.7-1.2*k],pick(["#0b3238","#1e3048","#16132b","#1a4051"]));
  }
  for(const [x,z,k] of [[12,-17,1],[-15,-18,-1],[-17,-4,-1],[14,8,1],[-14,12,-1],[19,-42,1],[-17,-47,-1]]){
    const trunk="#241422";
    add("rough",[x,0,z],[10,3.06,8],black);
    for(let i=0;i<8;i++){
      const next=[x-k*rnd(1,8),rnd(6,14),z+rnd(-4,4)];
      segment([x,.3,z],[x-k*1.47,5.4,z],1.29,trunk);
      segment([x-k*1.47,5.4,z],next,.43,trunk);
      for(let j=0;j<132;j++){
        const xx=next[0]+rnd(-3.6,3.6),yy=next[1]+rnd(-1.1,1.1),zz=next[2]+rnd(-1.87,1.87);
        const c=pick(pinks);
        add("rough",[xx,yy,zz],[rnd(.28,1.22),rnd(.13,.65),rnd(.29,1.09)],c,[rnd(),rnd(),rnd()],rnd(.22,1.57));
        if(j%7===0){
          const long=rnd(.6,3);
          for(let q=0;q<7;q++){
            add("rough",[xx+.12*Math.sin(q*2),yy-q*long/7,zz],[.31-q*.032,.32,.26-q*.026],c,identity,rnd(.34,1.31));
          }
        }
      }
    }
    lantern(x-k*4,1.05,z+1,1.6);
  }
  for(let j=0;j<170;j++){
    const x=pick([-1,1])*rnd(6.8,33),z=rnd(-67,15),s=rnd(.31,.79);
    box([x,.61*s,z],[s,1.31*s,s],lit,identity,rnd(2.2,6));
    box([x,1.28*s,z],[s*1.1,.11*s,s*1.1],black);
  }

  const petalModel=new T.IcosahedronGeometry(.5,0);
  const petals=[];
  for(let i=0;i<375;i++){
    const petal=new T.Mesh(petalModel,new T.MeshBasicMaterial({color:new T.Color(pick(["#ff78b3","#ffd0eb","#ff477a"])).multiplyScalar(2.6)}));
    const x=rnd(-19,17),y=rnd(6,22),z=rnd(-40,18);
    const size=rnd(.07,.23),speed=rnd(3,11),a=rnd(-2,2);
    petal.scale.set(size,.1*size,size*.52);
    scene.add(petal);
    petals.push(t=>{
      petal.position.set(x+4.2*t+1.42*Math.sin(i+t*4),y-speed*t+Math.cos(i+t*4)*.45,z+t*a);
      petal.rotation.set(i+t*8,i*.247+t*a*5,i/7+Math.sin(t*4+i)*1.2);
    });
  }
  const reflection=new T.WebGLRenderTarget(1024,576,{type:T.HalfFloatType,minFilter:T.LinearFilter});
  const mirror=lens.clone();
  const pv=new T.Matrix4();
  const surface=new T.Mesh(new T.PlaneGeometry(440,440),new T.ShaderMaterial({
    uniforms:{ref:{value:reflection.texture},matrix:{value:pv},clockT:world.t},
    vertexShader:`
      varying vec3 pos;
      void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`
      uniform sampler2D ref;
      uniform float clockT;
      uniform mat4 matrix;
      varying vec3 pos;
      void main(){
        vec4 p=matrix*vec4(pos,1.);
        vec2 uv=p.xy/p.w*.5+.5;
        float r=cos(pos.x*2.35+pos.z*3.+clockT*13.)*.5+sin(pos.z*22.+pos.x+clockT*18.)*.41;
        float s=sin(pos.z*10.-clockT*11.+cos(pos.x*.92))+cos(pos.x*.37+pos.z*9.-clockT*7.);
        vec2 flow=vec2(r,s)*.007;
        vec3 col=texture2D(ref,uv+flow).rgb;
        vec3 tint=vec3(.006,.155,.183);
        col=col*.56+tint*(.37+.08*r)+.09*pow(abs(r),4.);
        col=mix(col,tint,.42*smoothstep(35.,95.,distance(cameraPosition,pos)));
        gl_FragColor=vec4(col,1.);
      }`,
  }));
  surface.rotation.x=-Math.PI*.5;scene.add(surface);
  return time=>{
    for(const fn of petals)fn(time);
    const target=[-9+7*time,8.7+1.87*time,-45];
    camera([1.45-4.1*time,3.95+2.26*time,19-26*time],target,60+3*time,.021-.064*time);
    mirror.position.copy(lens.position);mirror.position.y*=-1;
    mirror.fov=lens.fov;mirror.updateProjectionMatrix();
    mirror.lookAt(target[0],-target[1],target[2]);mirror.rotateZ(-.021+.064*time);
    mirror.updateMatrixWorld();pv.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    world.t.value=time;
    surface.visible=false;
    renderer.setRenderTarget(reflection);
    renderer.render(scene,mirror);
    surface.visible=true;
  };
}

export function makeMovie(name,w,h) {
  const id=["edge","spider","titan","blade"].indexOf(name);
  const world=setup(id,w,h);
  const update=id===0?city(world,false):id===1?city(world,true):id===2?terrace(world):shrine(world);
  world.flush();
  return t=>{update(t);return world.paint(t)};
}
