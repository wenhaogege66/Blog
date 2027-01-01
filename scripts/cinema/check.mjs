// Optional integration check against a local running build with Playwright.
import { createRequire } from "node:module";
import { strict as assert } from "node:assert";
import { fileURLToPath } from "node:url";
import { existsSync, readFileSync } from "node:fs";

const catalog=JSON.parse(readFileSync(new URL("../../src/lib/highlights.json",import.meta.url),"utf8"));
const streams=JSON.parse(readFileSync(new URL("../../src/lib/streams.json",import.meta.url),"utf8"));
const scores=catalog.map(({key})=>["m4a","mp3"].find(ext=>
  existsSync(new URL("../../public/motion/pv/"+key+"."+ext,import.meta.url))
));
const engine=process.env.ENGINE||"chromium";
const pw=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||"playwright");
const base=process.env.SITE||"http://127.0.0.1:3198";
const browser=await pw[engine].launch(engine==="chromium"?{args:["--enable-gpu","--use-angle=metal"]}:{});
const viewport=process.env.PHONE?{width:390,height:844}:{width:1440,height:900};
const page=await browser.newPage({viewport,hasTouch:!!process.env.PHONE,reducedMotion:"no-preference"});
const errors=[],loaded=new Set(),outside=[],audioRequests=[],continuations=[];
page.on("pageerror",e=>errors.push(e.message));
page.on("request",req=>{
  if(req.url().endsWith(".mp4")) loaded.add(new URL(req.url()).pathname);
  if(req.url().endsWith(".m4s")) continuations.push(new URL(req.url()).pathname);
  if(/\.(mp3|m4a)$/.test(req.url()))audioRequests.push(req.url());
  if(/^https?:/.test(req.url()) && new URL(req.url()).origin!==new URL(base).origin) outside.push(req.url());
});
try{
  await page.goto(base+"/",{waitUntil:"networkidle"});
  await page.waitForSelector('.story[data-ready][data-cinema="pv"]');
  const segmented=loaded.has(streams[catalog[0].url].start);
  if(segmented){
    const requests=await page.evaluate(path=>performance.getEntriesByName(new URL(path,location.href).href)
      .map(r=>r.startTime),streams[catalog[0].url].start);
    assert.equal(requests.length,1,"The bootstrap and decoder must share one request");
  }
  assert.deepEqual([...loaded],[segmented?streams[catalog[0].url].start:catalog[0].url]);
  assert.deepEqual(continuations,[],"the opening shot should not fetch its tail at rest");
  if(engine==="chromium")assert(segmented,"Chromium should load the progressive stream");
  const layers=await page.locator(".flux").evaluate(c=>({...c.dataset}));
  assert(layers.depth||layers.prism,"3D or canvas fallback expected");
  const videos=await page.locator("video.shot-film").count();
  assert.equal(videos,4);
  const links=await page.locator(".official-trailer").evaluateAll(list=>list.map(a=>[a.hostname,a.target,a.rel]));
  assert.deepEqual(links.map(x=>x[0]),["www.netflix.com","www.youtube.com","shingeki.tv","kimetsu.com"]);
  assert(links.every(([,target,rel])=>target==="_blank"&&rel.includes("noopener")&&rel.includes("noreferrer")));
  assert.equal(await page.locator("iframe").count(),0);
  console.log(engine,viewport,layers);
  const samples=await page.evaluate(async ({clips,streams})=>{
    const results=[];
    const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    const surface=document.createElement("canvas");
    surface.width=48;surface.height=27;
    const ctx=surface.getContext("2d",{willReadFrequently:true});
    const pixels=v=>{
      ctx.drawImage(v,0,0,48,27);
      return ctx.getImageData(0,0,48,27).data.reduce((n,byte)=>(Math.imul(n,31)+byte)>>>0,1);
    };
    for(const [i,el] of Array.from(document.querySelectorAll("[data-chapter]")).entries()) {
      const video=document.querySelectorAll(".shot-film")[i];
      const plate=video.closest(".plate");
      const {frames,tail,key,url,cues}=clips[i];
      if(key!==el.dataset.chapter) throw Error("wrong film order");
      const run=el.matches(".shot-run")?el:el.querySelector(".shot-run");
      const top=run.getBoundingClientRect().top+scrollY;
      const hold=run.getBoundingClientRect().height-run.firstElementChild.getBoundingClientRect().height;
      const seek=async value=>{
        const start=performance.now();
        scrollTo({top:top+value*hold,behavior:"instant"});
        await tick();await tick();
        const actual=(scrollY-top)/hold,from=i?.18:0;
        const index=Math.round(from*(frames-1)+(frames-1-tail-from*(frames-1))*actual);
        const target=(index+.25)/24;
        while(video.seeking||video.readyState<2||plate.dataset.movie!=="ready"||Math.abs(video.currentTime-target)>.012) {
          if(performance.now()-start>4000) throw Error([i,plate.dataset.movie,video.readyState,video.error?.message,video.currentTime,target,el.style.getPropertyValue("--clip")].join(" "));
          await tick();
        }
        await tick();
        if(!video.paused||!video.muted||getComputedStyle(video).opacity!=="1") throw Error("playing or invisible");
        if(plate.dataset.shot!==cues.findLast(c=>c.frame<=index).shot) throw Error("wrong framing");
        if(Math.abs(run.firstElementChild.getBoundingClientRect().top)>1.01) throw Error("unpinned heading");
        return [video.currentTime,pixels(video),getComputedStyle(video).objectPosition];
      };
      const a=await seek(.12);
      if(plate.querySelector(".keyframe").getBoundingClientRect().width) throw Error("artwork obscures "+key);
      const streamed=video.currentSrc.startsWith("blob:") &&
        performance.getEntriesByName(new URL(streams[url].start,location.href).href).length>0;
      if((!video.currentSrc.endsWith(url)&&!streamed)||video.videoWidth!==1920||Math.abs(video.duration-frames/24)>.002)
        throw Error("incorrect film "+key);
      const bounds=video.getBoundingClientRect();
      const minHeight=plate.dataset.shot==="lucy"?Math.min(innerWidth*.72,innerHeight*.5):innerHeight*.5;
      if(bounds.height<minHeight||bounds.width<innerWidth*.6) throw Error("film too small "+key);
      const b=await seek(.49), c=await seek(.88);
      for(const control of el.querySelectorAll(".scene-actions :is(button,a)")){
        const {left,top,width,height}=control.getBoundingClientRect();
        if(!width||!height||!control.contains(document.elementFromPoint(left+width/2,top+height/2))) throw Error("unreachable scene action "+i);
      }
      await new Promise(resolve=>setTimeout(resolve,310));
      const fixed=[video.currentTime,pixels(video),getComputedStyle(video).objectPosition];
      const back=await seek(.49), first=await seek(.12);
      for(const value of [.25,.88,.75,.23,.52,.04,.33,.96,.12,.22,.82]) {
        scrollTo({top:top+value*hold,behavior:"instant"});
        await tick();
      }
      const rapid=await seek(.49);
      results.push({scene:el.dataset.chapter,a,b,c,fixed,back,first,rapid});
    }
    return results;
  },{clips:catalog,streams});
  for(const {scene,a,b,c,fixed,back,first,rapid} of samples) {
    assert(a[0]<b[0] && b[0]<c[0]);
    assert.equal(new Set([a[1],b[1],c[1]]).size,3);
    assert.deepEqual(c,fixed,scene+" stop");
    assert.deepEqual(b,back,scene+" reverse");
    assert.deepEqual(a,first,scene+" rewind");
    assert.deepEqual(b,rapid,scene+" fast scrub");
    console.log(scene,[a,b,c,fixed,back,first].map(s=>s[0].toFixed(3)).join(" → "),"pixel check ok");
  }
  assert.equal(loaded.size,4);
  if(segmented)assert.deepEqual(continuations,[streams[catalog[0].url].rest]);
  assert.deepEqual(audioRequests,[],"no audio transfer before opting in");
  assert.equal(await page.locator(".scene-audio").count(),scores[3]?1:0);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const tabs=page.locator(".clip-tabs button");
  const modal=page.locator("dialog.clip-library");
  const clip=page.locator(".shot-film").last();
  const lastTime=await clip.evaluate(v=>v.currentTime);
  const external=[];
  page.on("request",req=>{
    if(!/^(blob|data):/.test(req.url()) && (req.method()!=="GET" || new URL(req.url()).origin!==new URL(base).origin)) external.push(req.method());
  });
  await page.locator(".clip-cue").last().click();
  assert.equal(await tabs.count(),4);
  await modal.locator('input[type=file]').setInputFiles(fileURLToPath(new URL("../../public/motion/edge.mp4",import.meta.url)));
  const slider=modal.locator('input[type=range]');
  await slider.waitFor();
  const mark=async(time,label)=>{
    await slider.evaluate((input,value)=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(input,String(value));
      input.dispatchEvent(new Event("input",{bubbles:true}));
    },time);
    await modal.getByRole("button",{name:label}).click();
  };
  await mark(1,"设为起点");
  await mark(1.5,"设为终点");
  assert.equal(Number(await modal.locator('input[name=start]').inputValue()),1);
  assert.equal(Number(await modal.locator('input[name=end]').inputValue()),1.5);
  await modal.locator("button[type=submit]").click();
  await modal.waitFor({state:"hidden"});
  await page.waitForFunction(()=>{
    const video=document.querySelectorAll(".shot-film")[3];
    return video.src.startsWith("blob:") && !video.seeking && video.currentTime>=1 && video.currentTime<1.5;
  });
  assert(!await page.locator(".keyframe").last().isVisible());
  assert(!await page.locator(".official-trailer").last().isVisible());
  assert.equal(await page.locator(".scene-audio").count(),0);
  await page.locator(".clip-cue").last().click();
  await modal.getByRole("button",{name:"恢复默认"}).click();
  await modal.locator(".clip-done").click();
  await page.waitForFunction(time=>{
    const v=document.querySelectorAll(".shot-film")[3];
    return !v.closest(".plate").hasAttribute("data-local") &&
      (v.src.endsWith("/motion/pv/blade.mp4")||v.src.startsWith("blob:")) &&
      v.readyState>=2 && !v.seeking && Math.abs(v.currentTime-time)<.012;
  },lastTime);
  assert(!await page.locator(".keyframe").last().isVisible());
  assert(await page.locator(".official-trailer").last().isVisible());
  assert.deepEqual(external,[]);
  console.log("local selection, visual trim, restore and no uploads ok");
  await page.evaluate(async()=>{
    for(const index of [0,3,1,2,0,2,3,1]) {
      document.querySelectorAll("[data-chapter]")[index].scrollIntoView({behavior:"instant"});
      await new Promise(done=>requestAnimationFrame(done));
    }
  });
  await page.waitForFunction(frames=>{
    const v=document.querySelectorAll(".shot-film")[1];
    const time=(Math.round(.18*(frames-1))+.25)/24;
    return document.querySelector(".story").dataset.scene==="spider" && !v.seeking && Math.abs(v.currentTime-time)<.012;
  },catalog[1].frames);
  console.log("rapid chapter jumps ok");
  assert.equal(await page.locator(".scene-audio").count(),scores[1]?1:0);
  loaded.clear();
  await page.goto(base+"/?view=art",{waitUntil:"networkidle"});
  await page.waitForSelector('.story[data-cinema="art"] .plate[data-movie="ready"]');
  assert.equal(await page.locator(".scene-audio").count(),0);
  assert.deepEqual([...loaded],["/motion/edge.mp4"]);
  assert(await page.locator(".keyframe").first().isVisible());
  await page.goto(base+"/?view=film",{waitUntil:"networkidle"});
  await page.waitForSelector('.story[data-cinema="film"] .plate[data-movie="ready"]');
  assert(!await page.locator(".keyframe").first().isVisible());
  assert(!await page.locator(".official-trailer").first().isVisible());
  await page.goto(base+"/?view=still",{waitUntil:"networkidle"});
  assert.equal(await page.locator(".shot-film[src]").count(),0);
  assert(await page.locator(".keyframe").first().isVisible());
  assert(await page.locator(".still-source").first().isVisible());
  assert.deepEqual(outside,[]);
  console.log("static artwork, comparison views and no third-party media loads ok");
  assert.deepEqual(errors,[]);
  if(engine==="chromium"){
    for(const mode of ["native","broken-part","save-data","reduced"]){
      const p=await browser.newPage({viewport,reducedMotion:mode==="reduced"?"reduce":"no-preference"});
      const seen=new Set(),issues=[];
      p.on("pageerror",e=>issues.push(e.message));
      p.on("request",r=>{if(r.url().startsWith(base+"/motion/"))seen.add(new URL(r.url()).pathname);});
      if(mode==="native")await p.addInitScript(()=>{
        for(const key of ["MediaSource","ManagedMediaSource"])Object.defineProperty(window,key,{value:undefined});
      });
      if(mode==="broken-part")await p.route("**/*.m4s",r=>r.fulfill({status:503,body:"unavailable"}));
      if(mode==="save-data")await p.addInitScript(()=>{
        Object.defineProperty(navigator,"connection",{value:{saveData:true,effectiveType:"4g"}});
      });
      await p.goto(base+"/",{waitUntil:"networkidle"});
      if(mode==="reduced"){
        assert.equal(await p.locator(".shot-film[src]").count(),0);
      } else {
        await p.waitForSelector('.plate[data-movie="ready"]',{state:"attached"});
        await p.evaluate(()=>{
          const run=document.getElementById("home");
          scrollTo({top:.83*(run.offsetHeight-run.firstElementChild.offsetHeight),behavior:"instant"});
        });
        await p.waitForFunction(()=>{
          const v=document.querySelector(".shot-film");
          return v.readyState>=2&&!v.seeking&&v.currentTime>3.4&&v.closest(".plate").dataset.movie==="ready";
        });
        if(mode==="save-data"){
          assert(!seen.has(streams[catalog[1].url].start));
          assert(!seen.has(catalog[1].url));
        } else {
          assert(seen.has(catalog[0].url));
          assert.equal(seen.has(streams[catalog[0].url].rest),mode==="broken-part");
        }
      }
      assert.deepEqual(issues,[]);
      await p.close();
    }
    console.log("native playback, failed segment fallback, save-data and reduced motion ok");
  }
}finally{
  await browser.close();
}
