import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { locateChapter, readingShade, seamFor } from "../src/lib/chapters.ts";
import { projection } from "../src/lib/projection.ts";
import { clipTime, sampleShot, trackFocus } from "../src/lib/scroll-film.ts";
const highlights=JSON.parse(readFileSync(new URL("../src/lib/highlights.json",import.meta.url),"utf8"));

const chapters = [
  { top: 0, content: Infinity },
  { top: 900, content: 1800 },
  { top: 3093.5, content: 3993.5 },
  { top: 5060.25, content: 5960.25 },
];
const at = (y, markers=chapters, height=900) => locateChapter(markers,y,height);

test("a new chapter enters exactly one viewport before its anchor", () => {
  chapters.slice(1).forEach(({top},i) => {
    assert.deepEqual(at(top-900).reveal, 0);
    assert.equal(at(top-450.1).active, i);
    assert.equal(at(top-450).active, i+1);
    assert.equal(at(top-450).reveal, .5);
    assert.equal(at(top-450).screen, -.5);
    assert.deepEqual(at(top), {base:i+1, active:i+1, reveal:0, screen:0});
  });
  assert.equal(at(20000).active,3);
  assert.equal(at(20000).reveal,0);
});

test("navigation jumps, resize and English copy use the measured positions", () => {
  const longer = chapters.with(3,{top:5860,content:6700});
  assert.equal(at(5100).active,3);
  assert.equal(at(5100,longer).active,2);
  assert.equal(at(5480,longer,670).active,2);
  assert.equal(at(5480,longer,830).active,3);
  assert.equal(at(0,chapters,970).reveal,0);
  assert.equal(at(0,chapters.slice(0,1)).active,0);
});

test("the full image is visible on arrival, and its shade increases behind copy", () => {
  assert.equal(readingShade(chapters[0],888,900),0);
  for (const marker of chapters.slice(1)) {
    assert.equal(readingShade(marker,marker.top,900),0);
    let last = 0;
    for (let y=marker.top; y<=marker.content; y+=10) {
      const shade = readingShade(marker,y,900);
      assert(shade>=last && shade<=1);
      last=shade;
    }
    assert.equal(last,1);
  }
});

test("the illustrated boundary and CSS clip match in portrait and landscape", () => {
  for (const key of ["spider","titan","blade"]) {
    for (const aspect of [390/844, 1, 16/9, 21/9]) {
      let previous;
      for (let j=0;j<=50;j++) {
        const {line,clip}=seamFor(key,j/50,aspect);
        const points=line.split(" ").map(x=>x.split(",").map(Number));
        const polygon=clip.slice(8,-1).replaceAll("%","").split(",").map(x=>x.split(" ").map(Number));
        assert.equal(polygon.length,points.length+2);
        assert.equal(points[0][0],0);
        assert.equal(points.at(-1)[0],1000);
        for (const [i,[x,y]] of points.entries()) {
          assert(y>=0 && y<=1000);
          assert(Math.abs(polygon[i][0]*10-x)<.11);
          assert(Math.abs(polygon[i][1]*10-y)<.11);
          if (previous) assert(y < previous[i][1], "the cut must not backtrack");
        }
        previous=points;
      }
    }
  }
});

test("revisiting the same pixel in reverse reproduces all three cuts", () => {
  const pixels=[0,90,722,910,1750,2372,2541,3078,3408,4613,4910,5400,6300];
  const keys=["edge","spider","titan","blade"];
  function capture(y) {
    const state=at(y);
    const {base,reveal,active}=state;
    return {
      ...state,
      shade:readingShade(chapters[active],y,900),
      seam:reveal ? seamFor(keys[base+1],reveal,1.6) : null,
    };
  }
  const forward=pixels.map(capture);
  assert.deepEqual([...pixels].reverse().map(capture),forward.reverse());
});

test("the incoming and outgoing meshes use opposite sides of the same cut", () => {
  for (const key of ["spider","titan","blade"]) {
    for (const t of [.01,.25,.49,.5,.67,.99]) {
      const {clip,above} = seamFor(key,t,1.6);
      assert.equal(clip.replace(",100% 100%,0% 100%)",",100% 0%,0% 0%)"),above);
    }
  }
});

test("the prism clears the wordmark in both phone and desktop layouts", () => {
  for (const [width,height,phone] of [[320,568,true],[390,844,true],[768,1024,true],
    [568,320,false],[844,390,false],[1024,768,false],[1440,900,false],[2560,1080,false]]) {
    for (const x of [-1,1]) for (const y of [-1,1]) for (const time of [0,1.35,4.08,6]) {
      const pose=projection({scene:"edge",x,y,time,position:0},width,height);
      assert.equal(pose.narrow,phone);
      const halfHeight=.8*pose.r;
      if (phone) assert(pose.y+halfHeight<.59);
      else assert(pose.y-halfHeight>.56);
      assert(pose.x*width>halfHeight*height && (1-pose.x)*width>halfHeight*height);
    }
  }
});

test("scene composition can be scrubbed in either direction with no accumulated drift", () => {
  for (const scene of ["edge","spider","titan","blade"]) {
    const sample=position=>projection({scene,x:0,y:0,time:6+4.8*position,position},1280,800);
    const path=scene==="edge"?[0,.08,.25,.41]:[-.47,-.25,0,.3,.6];
    const forward=path.map(sample);
    for(const [i,p] of forward.entries()) {
      assert(p.r>0 && Number.isFinite(p.r));
      if (i) assert(p.y<forward[i-1].y);
    }
    assert.deepEqual(path.reverse().map(sample),forward.reverse());
  }
});

test("all movie frames are reachable and reversible, including the pinned interval", () => {
  for (const first of [true,false]) {
    for(const height of [844,900,390]) {
      const top=first?0:height*2;
      const hold=height*(first?1.12:1.02);
      const shot={first,top,hold,end:top+height+hold};
      const at=y=>sampleShot(shot,top+y,height);
      const travel=Array.from({length:Math.ceil(height*2+hold)+2},(_,i)=>i-height);
      const forward=travel.map(y=>at(y).progress);
      assert.deepEqual(forward,travel.toReversed().map(y=>at(y).progress).reverse());
      assert.equal(forward[0],0);
      assert.equal(forward.at(-1),1);
      assert.equal(at(0).progress,first?0:.18);
      assert(Math.abs(at(hold).progress-.82)<1e-6);
      assert(Math.abs(at(hold/2).screen)<1e-6);
      assert(Math.abs(at(hold+height*.4).screen-.4)<1e-6);
      assert.equal(at(-height/2).screen,-.5);
      assert(forward.every((progress,i)=>!i||progress>=forward[i-1]));
      assert.equal(new Set(forward.map(p=>Math.floor(clipTime(p,4,120)*30))).size,120);
    }
  }
});

test("each PV reaches its final highlight before the heading gives way to the copy",()=>{
  assert.deepEqual(highlights.map(c=>c.key),["edge","spider","titan","blade"]);
  for(const clip of highlights) {
    const {frames,tail,cues}=clip;
    const first=clip.key==="edge";
    assert.equal(cues[0].frame,0);
    assert(tail>0 && frames-1-tail>=cues.at(-1).frame);
    for(const height of [390,568,844,900,1080]) {
      const top=first?0:height*2;
      const hold=Math.round(height*(height<=560?.92:first?1.12:1.02));
      const end=top+hold+4*height;
      const frame=y=>{
        const p=sampleShot({first,top,hold,end},y,height,clip).progress;
        return Math.floor(clipTime(p,frames/24,frames)*24);
      };
      const start=first?0:top-height;
      const travel=Array.from({length:end-start+1},(_,i)=>i+start);
      const forward=travel.map(frame);
      assert.equal(frame(top+hold),frames-1-tail);
      assert.deepEqual([...new Set(forward)],Array.from({length:frames},(_,i)=>i));
      assert.deepEqual(travel.reverse().map(frame),forward.reverse());
    }
  }
});

test("portrait crops hit each framing key and return without drift",()=>{
  for(const {frames,cues} of highlights) {
    for(const [i,{frame,track}] of cues.entries()) {
      if(!track)continue;
      const length=(cues[i+1]?.frame??frames)-frame;
      assert.equal(track[0][0],0);
      assert.equal(track.at(-1)[0],length-1);
      for(const [index,[n,x]] of track.entries()){
        assert.equal(trackFocus(track,n),x);
        if(index)assert(n>track[index-1][0]);
      }
      const positions=Array.from({length},(_,k)=>k);
      const forward=positions.map(k=>trackFocus(track,k));
      assert(forward.every(x=>x>=0 && x<=100));
      assert.deepEqual(positions.reverse().map(k=>trackFocus(track,k)),forward.reverse());
    }
  }
});

test("the footage keeps advancing under the copy until the chapter leaves",()=>{
  const shot={first:false,top:1000,hold:900,end:6500};
  const at=y=>sampleShot(shot,y,900).progress;
  assert(at(3750)>at(3250));
  assert(at(6300)>at(5300));
  assert(at(6300)<1);
  assert.equal(at(6500),1);
  assert.equal(at(7150),1);
});

test("frame samples stay inside the duration and the selected trim range",()=>{
  assert.equal(clipTime(-9,0),0);
  assert.equal(clipTime(.5,Infinity),0);
  assert.equal(clipTime(-1,5),0);
  assert(clipTime(1,.009)<.009);
  assert(clipTime(1,4,120)<4);
  assert(clipTime(1,4,120)>119/30);
  for(let i=0;i<120;i++) assert.equal(Math.floor(clipTime(i/119,4,120)*30),i);
  assert.equal(clipTime(13,1.5),1.48);
  assert.equal(clipTime(.5,1.5),.74);
});
