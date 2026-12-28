import assert from "node:assert/strict";
import test from "node:test";
import { locateChapter, readingShade, seamFor } from "../src/lib/chapters.ts";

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
