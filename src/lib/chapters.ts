import type { Scene } from "./scenes";

export type ChapterMarker = {
  top: number;
  content: number;
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (v: number) => v * v * (3 - 2 * v);

// Layout coordinates stay independent of transforms on the lettering.
// Scrolling, tabbing to a link and jumping to a hash use exactly the same map.
export function locateChapter(markers: ChapterMarker[], y: number, height: number) {
  let base = 0;
  while (base + 1 < markers.length && markers[base + 1].top <= y) base++;
  const next = markers[base + 1];
  const span = next ? Math.min(height, next.top - markers[base].top) : 0;
  const reveal = next && span > 0 ? clamp(1 - (next.top - y) / span) : 0;
  const active = reveal >= .5 ? base + 1 : base;
  const screen = (y - markers[active].top) / height;
  return {base, active, reveal, screen};
}

export function readingShade(marker: ChapterMarker, y: number, height: number) {
  return ease(clamp((y + height * .91 - marker.content) / (height * .60)));
}

type Point = [number,number];

// Viewport units from 0 to 1000. All of the small details are stationary
// relative to the cut. There is no new random noise on the return journey.
const bolt: Point[] = [[0,122],[277,32],[229,90],[553,-49],[498,11],[739,-76],[698,-13],[1000,-148]];
const noise = (n: number) => {
  const sample = Math.sin(n * 12.9898 + 78.233) * 43758.545;
  return sample - Math.floor(sample);
};
const ridge: Point[] = Array.from({length:76}, (_,i) => {
  const p = (i + (i && i < 75 ? .65*(noise(i) - .5) : 0)) / 75;
  return [p*1000, 56*Math.sin(p*5.7-1.93) + 25*Math.cos(p*21.4) + 39*(noise(i+103)-.5)];
});
const pool: Point[] = Array.from({length:119}, (_,i) => {
  const p = i/118;
  return [p*1000, 67*Math.sin(p*7.7+.51) + 22*Math.sin(p*17.4-1.6) + 13*Math.cos(32*p+.4)];
});
const shapes = {edge:bolt, spider:bolt, titan:ridge, blade:pool};
const line = (points: Point[]) => points.map(([x,y]) => x.toFixed(1)+","+y.toFixed(1)).join(" ");
const slash = "M0 92L181 44L70 82Z M314 74L478 5L388 37Z M540 10L695 -38L593 -12Z M746 -55L905 -127L958 -144Z M225 26L320 1L270 9Z";
const cinders = ridge.map(([x,y],i) => {
  const w=(1.8+noise(i)*4.4).toFixed(1);
  return "M"+x.toFixed(1)+","+(y-14-noise(i+110)*50).toFixed(1)+"l"+w+" -8 1 8 -4 4Z";
}).join("");
const foam = pool.map(([x,y],i):Point => [x, y + 24 + 11*Math.sin(i*.25) + 4*Math.sin(i*.52)]);
const wake = "M"+line(foam)+" L"+line(foam.map(([x,y],i):Point => [x,y+1+7*Math.pow(Math.sin(i*.14),6)]).reverse())+"Z";
const ink = {edge:slash, spider:slash, titan:cinders, blade:wake};

export function seamFor(key: Scene["key"], fraction: number, aspect: number) {
  const profile = shapes[key];
  const center = (1 - fraction) * 1000;
  const strength = Math.sin(Math.PI*fraction) * Math.min(1, .37+aspect*.58);
  const coordinates = profile.map(([x,bend]):Point => [x, center + bend*strength]);
  const css = coordinates.map(([x,y]) => (x/10).toFixed(2)+"% "+(y/10).toFixed(2)+"%");
  const edge="polygon("+css.join(",");
  return {
    line:line(coordinates),
    clip:edge+",100% 100%,0% 100%)",
    above:edge+",100% 0%,0% 0%)",
    trim:ink[key],
    transform:"translate(0 "+center.toFixed(1)+") scale(1 "+strength.toFixed(4)+")",
  };
}
