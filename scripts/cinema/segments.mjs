// Repackage only the existing silent cuts. No encoder, remote assets or
// media tooling on the hosting platform. Keep the MP4s for native fallback.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createFile } from "mp4box";

const clips=JSON.parse(readFileSync("src/lib/highlights.json","utf8"));
const output="/motion/stream/";
mkdirSync("public"+output,{recursive:true});
const index={};

for(const clip of clips) {
  const file=createFile();
  const bytes=readFileSync("public"+clip.url);
  const input=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
  input.fileStart=0;
  const groups=[];
  let info;
  file.onError=()=>{ throw Error("Invalid cut: "+clip.key); };
  file.onReady=movie=>{
    const track=movie.videoTracks[0];
    if(!track || movie.tracks.length!==1 || track.nb_samples!==clip.frames ||
      Math.abs(track.duration/track.timescale-clip.frames/24)>.0001) throw Error("Unexpected track: "+clip.key);
    // All current cuts have closed 5-frame GOPs without B frames. Fail the
    // build if a future export would create a non-decodable segment boundary.
    const samples=file.getTrackSamplesInfo(track.id);
    if(samples.some((s,i)=>s.dts!==s.cts || (i%5===0 && !s.is_sync))) throw Error("Check keyframes: "+clip.key);
    info={codec:track.codec, duration:track.duration/track.timescale};
    file.setSegmentOptions(track.id,null,{nbSamples:5,rapAlignement:false});
    groups.push(Buffer.from(file.initializeSegmentation().buffer));
    file.start();
  };
  file.onSegment=(_id,_user,data)=>groups.push(Buffer.from(data));
  file.appendBuffer(input);
  file.flush();
  if(!info || groups.length!==1+Math.ceil(clip.frames/5)) throw Error("Incomplete clip: "+clip.key);
  const digest=createHash("sha256").update(Buffer.concat(groups)).digest("hex").slice(0,16);
  const base=output+clip.key+"-"+digest;
  // First 30 samples are immediately scrubbable. The following groups are
  // requested on scroll intent. Later chapters already start on approach.
  const split=clip.key==="edge"?7:groups.length;
  const start=base+".mp4";
  writeFileSync("public"+start,Buffer.concat(groups.slice(0,split)));
  const rest=split<groups.length?base+".m4s":null;
  if(rest)writeFileSync("public"+rest,Buffer.concat(groups.slice(split)));
  // Exclusive byte ends of complete, independently decodable five-frame
  // groups. A long jump can load just its group before the stream catches up.
  let position=groups[0].length;
  const ends=groups.slice(1).map(group=>(position+=group.length));
  index[clip.url]={...info,start,rest,lead:split-1,ends};
}
writeFileSync("src/lib/streams.json",JSON.stringify(index,null,2)+"\n");
