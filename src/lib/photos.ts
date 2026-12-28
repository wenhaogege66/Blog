import type { Frame } from "@/components/media-viewer";

type Photo = Frame & {
  id: string;
  year: string;
  category: "旅行" | "校园" | "日常";
  thumb: string;
  focus: string;
};

function shot(id:string,year:string,category:Photo["category"],title:string,alt:string,caption:string,focus="50% 50%"):Photo {
  return {
    id, year, category, title, alt, caption, focus,
    src: "/life/"+id+".webp", thumb: "/life/"+id+"-small.webp",
  };
}

// Order in the album is chronological. The home strip uses stable IDs.
export const photos: Photo[] = [
  shot("shanghai","大一","旅行","上海 · 对峙","我站在一尊绿色巨人模型面前，仰头和它对视","论臂围，大一的我还差一点。","50% 36%"),
  shot("tower","大一","旅行","上海 · 东方明珠","穿着格子衬衫站在东方明珠塔附近的我","第一次翻到这张，先看见的还是那件格子衬衫。","50% 44%"),
  shot("competition","大二","校园","创赛 · 浙江赛区","团队在浙江省国际大学生创新大赛的蓝色背景板前合影","一起做项目、改路演稿、上台答辩的队友们。"),
  shot("coast","大三","旅行","舟山 · 海边","穿黑白外套、戴墨镜站在海边的我","海风一吹，头发就有了自己的想法。","50% 48%"),
  shot("beach","大三","旅行","舟山 · 沙滩","背后是海湾和沙滩，我靠在观景台的栏杆边","换个角度再看一眼海。","50% 42%"),
  shot("xlab","大三","校园","X-Lab · 入院仪式","我拿着话筒站在教室前排，身后是参加入院仪式的同学","这次站在讲台前，镜头朝着大家。","61% 53%"),
  shot("hackathon","大四","校园","黑客松","三个人在黑客松活动展板前的合影","写代码之外，也得给队友们留个合影。"),
  shot("gym","大四","日常","健身 · 一拖二","三个人在健身房镜子前合影","今天的训练搭子到齐了。","50% 50%"),
];
