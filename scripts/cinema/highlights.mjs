/**
 * Build scrollable silent shots from the four locally supplied PVs.
 * Frame ranges refer to decoded source frames, starting at zero, end exclusive.
 * No network access. Only the selected video frames go into the output.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import sharp from "sharp";

const root=fileURLToPath(new URL("../../",import.meta.url));
const input=path.join(root,"source-media/pv");
const output=path.join(root,"public/motion/pv");
const tempDir=path.join(root,"output/playwright/Scroll/pv/build");
const chapters=[
  {
    key:"edge", name:"霓虹残影", count:4295, tail:14,
    shots:[
      // Start on Lucy. The original eye close-up is held on a single drawing.
      // Cut the hold short, with a gentle optical push inside the letterbox.
      [3249,3267,"lucy","crop=1424:802:248:138,scale=3840:2160:flags=lanczos,zoompan=z='1+on*0.005':x='iw/2-iw/zoom/2':y='ih*.41-ih*.41/zoom':d=1:s=1920x1080:fps=24"],
      [1416,1423,"david","scale=3840:2160:flags=lanczos,zoompan=z='1+on*0.006':x='iw*.76-iw*.76/zoom':y='ih*.47-ih*.47/zoom':d=1:s=1920x1080:fps=24"],
      // Cut on the matching streaks, skipping the trailer's black inserts.
      [1426,1436,"rush"],[1438,1451,"rush"],[2738,2758,"jump"],[2857,2887,"optic"],
      // A match cut from the circular reflection to Earth above the moon.
      [3308,3327,"moon","crop=1424:802:248:138,scale=3840:2160:flags=lanczos,zoompan=z='1.14-on*0.007':x='iw/2-iw/zoom/2':y='ih*.62-ih*.62/zoom':d=1:s=1920x1080:fps=24"],
    ],
  },
  {
    key:"spider", name:"穿越裂隙", count:3594, tail:12,
    // Preserve the entire width of the theatrical picture.
    fit:"crop=1920:796:0:142",
    shots:[[1795,1811,"portal"],[1957,1974,"mask"],[1975,1978,"mask"],[2926,2997,"swing"]],
  },
  {
    key:"titan", name:"破空回望", count:720, tail:15,
    shots:[[333,349,"gear"],[286,313,"armor"],[360,399,"flight"],[526,548,"mikasa"],[548,571,"titan"]],
  },
  {
    key:"blade", name:"雪林刀光", count:4507, tail:4,
    fit:"scale=in_color_matrix=bt601:out_color_matrix=bt709",
    shots:[[2414,2448,"breath"],[2917,2947,"run"],[3168,3181,"steel"],[3181,3224,"draw"]],
  },
];
// Horizontal reframing for a narrow viewport. Each key is a decoded frame
// within that shot, paired with an object-position percentage.
const tracking={
  swing:[[0,50],[13,57],[19,53],[26,57],[34,63],[40,57],[46,46],[51,19],[54,19],[58,36],[65,44],[70,48]],
  run:[[0,5],[4,11],[8,29],[11,54],[13,62],[16,38],[22,43],[29,44]],
  draw:[[0,35],[16,37],[26,44],[32,38],[42,32]],
  mikasa:[[0,44],[6,31],[12,28],[17,32],[21,28]],
};
const choose=process.argv[2]||"all";
if(choose!=="all"&&!chapters.some(ch=>ch.key===choose))throw Error("Choose edge, spider, titan, blade or all");
const probe=file=>JSON.parse(execFileSync("ffprobe",["-v","error","-of","json","-show_streams",file])).streams;
const video=(...args)=>execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-y",...args],{maxBuffer:32<<20});
const select=(dir,condition)=>{
  const options=readdirSync(dir).filter(condition);
  if(options.length!==1) throw Error("Expected one match under "+dir);
  return path.join(dir,options[0]);
};
const frames=ch=>ch.shots.reduce((n,[a,b])=>n+b-a,0);
for(const dir of [output,tempDir]) mkdirSync(dir,{recursive:true});
for (const [i,ch] of chapters.entries()) {
  if(choose!=="all" && choose!==ch.key)continue;
  const dir=select(input,name=>name.startsWith("0"+(i+1)+"-"));
  const source=select(dir,name=>/\.mp4$/i.test(name)&&!name.startsWith("."));
  const stream=probe(source).find(s=>s.codec_type==="video");
  if(+stream?.nb_frames!==ch.count||stream.width!==1920||stream.height!==1080)
    throw Error("The source edit changed. Check cut points before rendering "+ch.key);
  const n=ch.shots.length;
  const filters=["[0:v:0]split="+n+ch.shots.map((_,j)=>"[s"+j+"]").join("")];
  for(const [j,[a,b,,fit=ch.fit]] of ch.shots.entries()){
    filters.push(["[s"+j+"]trim=start_frame="+a+":end_frame="+b,
        "setpts=PTS-STARTPTS",fit,"setsar=1","format=yuv420p","settb=1/24","setpts=N[v"+j+"]"].filter(Boolean).join(","));
  }
  filters.push(ch.shots.map((_,j)=>"[v"+j+"]").join("")+"concat=n="+n+":v=1:a=0,settb=1/24,setpts=N[out]");
  const tmp=path.join(tempDir,ch.key+".mp4");
  video("-threads","4","-i",source,"-filter_complex_threads","4","-filter_complex",filters.join(";"),
    "-map","[out]","-an","-sn","-dn","-map_metadata","-1","-map_chapters","-1",
    "-c:v","libx264","-pix_fmt","yuv420p","-threads","5","-preset","slow","-crf","18",
    "-r","24","-bf","0","-g","5","-keyint_min","5","-sc_threshold","0","-movflags","+faststart",
    "-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709",tmp);
  const tracks=probe(tmp);
  const [out]=tracks;
  if(tracks.length!==1||out.codec_type!=="video"||out.codec_name!=="h264"||+out.nb_frames!==frames(ch)||
     Math.abs(+out.duration-frames(ch)/24)>.0001) throw Error("Invalid output for "+ch.key+" got "+out.nb_frames+" frames");
  const still=video("-i",tmp,"-frames:v","1","-an","-f","image2pipe","-vcodec","png","pipe:1");
  const cover=path.join(tempDir,ch.key+".webp");
  await sharp(still).webp({quality:89}).toFile(cover);
  renameSync(tmp,path.join(output,ch.key+".mp4"));
  renameSync(cover,path.join(output,ch.key+".webp"));
  console.log(ch.key,out.width+"x"+out.height,out.nb_frames+" frames",out.duration+" seconds");
}
const index=chapters.map(ch=>{
  const {key,name,tail}=ch;
  const cues=[];
  let frame=0,last;
  for(const [a,b,shot] of ch.shots){
    if(shot!==last) cues.push({frame,shot,track:tracking[shot]});
    last=shot;
    frame+=b-a;
  }
  return {key,name,frames:frame,tail,cues,url:"/motion/pv/"+key+".mp4"};
});
for(const {key,frames:count} of index){
  const [out]=probe(path.join(output,key+".mp4"));
  if(+out.nb_frames!==count) throw Error("Rebuild all chapters to update "+key);
}
writeFileSync(path.join(root,"src/lib/highlights.json"),JSON.stringify(index,null,2)+"\n");
