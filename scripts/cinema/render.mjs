/**
 * Offline frame renderer. No network traffic or audio inputs.
 * Usage: PLAYWRIGHT_PATH=/path/to/playwright node scripts/cinema/render.mjs edge
 */
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {mkdir,writeFile} from "node:fs/promises";
import {execFileSync,spawn} from "node:child_process";
import sharp from "sharp";
import {once} from "node:events";
import path from "node:path";
import {performance} from "node:perf_hooks";

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH || "playwright");
const root=path.dirname(fileURLToPath(import.meta.url));
const assets=path.resolve(root,"../../public/motion");
const scratch=path.resolve(root,"../../output/playwright/Scroll");
const ids=["edge","spider","titan","blade"];
const which=process.argv[2]||"all";
if(which!=="all" && !ids.includes(which)) throw new Error("Select edge, spider, titan, blade or all");
const proof=process.argv.includes("--proof");
const w=proof?1120:1920, h=w*9/16;
const count=120;
await Promise.all([assets,scratch].map(dir=>mkdir(dir,{recursive:true})));
const browser=await chromium.launch({args:["--use-angle=metal","--enable-gpu"]});
const boot=async (name)=>{
  const page=await browser.newPage({viewport:{width:w,height:h}});
  page.on("pageerror",error=>console.error(error.message.slice(0,1000)));
  page.on("console",msg=>{if(["warning","error"].includes(msg.type())) console.log(msg.text().slice(0,1200))});
  await page.route("**/*",async route=>{
    const url=new URL(route.request().url());
    if(url.hostname!=="cinema.local") return route.abort();
    const id=path.basename(url.pathname);
    if(!id) return route.fulfill({contentType:"text/html",body:'<!DOCTYPE html><body></body>'});
    if(["three.module.min.js","three.core.min.js"].includes(id))return route.fulfill({path:path.resolve(root,"../../node_modules/three/build",id),contentType:"text/javascript"});
    if(["world.mjs","pictures.mjs"].includes(id))return route.fulfill({path:path.join(root,id),contentType:"text/javascript"});
    return route.abort();
  });
  await page.goto("http://cinema.local/");
  await page.evaluate(async ([name,w,h])=>{
    const {makeMovie}=await import("/pictures.mjs");
    window.paint=makeMovie(name,w,h);
  },[name,w,h]);
  return page;
};
async function render(name) {
  const page=await boot(name);
  const clock=performance.now();
  const encoder=proof?null:spawn("ffmpeg",["-hide_banner","-loglevel","error","-y","-framerate","30","-f","image2pipe","-vcodec","mjpeg","-i","pipe:0","-an","-vf","scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p","-c:v","libx264","-threads","5","-preset","slow","-crf",name==="titan"?"22":"25","-g","8","-keyint_min","8","-sc_threshold","0","-bf","0","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-movflags","+faststart",path.join(assets,name+".mp4")],{stdio:["pipe","inherit","inherit"]});
  const finish=encoder&&once(encoder,"close");
  const frames=proof?[0,60,119]:Array.from({length:count},(_,i)=>i);
  for(const i of frames) {
    const bytes=await page.evaluate(t=>window.paint(t).toDataURL("image/jpeg",.967).split(",")[1],i/(count-1));
    const jpg=Buffer.from(bytes,"base64");
    if(proof)await writeFile(path.join(scratch,name+i+".jpg"),jpg);
    if(encoder&&!encoder.stdin.write(jpg))await once(encoder.stdin,"drain");
    if(i%30===0||i===119)console.log(name,i,jpg.length,"bytes",Math.round(performance.now()-clock)+"ms");
  }
  if(encoder){
    encoder.stdin.end();
    const [code]=await finish;
    if(code!==0)throw Error("encoder exited with "+code);
    const start=execFileSync("ffmpeg",["-v","error","-i",path.join(assets,name+".mp4"),"-frames:v","1","-f","image2pipe","-vcodec","png","pipe:1"],{maxBuffer:24<<20});
    await sharp(start).resize(1440).webp({quality:82}).toFile(path.join(assets,name+".webp"));
  }
  await page.close();
}
try{for(const id of which==="all"?ids:[which])await render(id);}
finally{await browser.close();}
