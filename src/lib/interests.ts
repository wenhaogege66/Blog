import type { Frame } from "@/components/media-viewer";
import { stillPath } from "./scenes";

const sheets = {
  listen: [1312,1034], play: [1512,854], read: [1680,1204], film: [1560,1805],
} as const;

function cover(sheet:keyof typeof sheets, box:[number,number,number,number], title:string, caption:string):Frame {
  const alt = sheet==="listen" ? title+"《"+caption+"》专辑封面" :
    "《"+title+"》"+(sheet==="read"?"书封":sheet==="play"?"游戏画面":"海报");
  return {src:"/interests/"+sheet+".webp", region:[...sheets[sheet],...box], title, alt, caption};
}

function still(id:string, title:string, alt:string, caption:string):Frame {
  return { src:stillPath(id), title, alt, caption };
}

export const records = [
  cover("listen",[452,23,408,408],"李荣浩","模特"),
  cover("listen",[878,23,410,408],"Ed Sheeran","="),
  cover("listen",[24,527,408,408],"The Weeknd","Starboy"),
  cover("listen",[451,527,410,408],"Maroon 5","Overexposed"),
  cover("listen",[878,527,408,408],"Avicii","Stories"),
];

export const read = [
  still("white-night","白夜行","东野圭吾《白夜行》书封","东野圭吾 · 读过"),
  still("suspect-x","嫌疑人X的献身","东野圭吾《嫌疑人X的献身》书封","东野圭吾 · 读过"),
  still("namiya","解忧杂货店","东野圭吾《解忧杂货店》书封","东野圭吾 · 读过"),
  cover("read",[706,144,272,385],"放学后","东野圭吾 · 读过"),
  cover("read",[1359,144,270,384],"百年孤独","加西亚·马尔克斯 · 读过"),
  still("sunflower","青铜葵花","曹文轩《青铜葵花》书封","曹文轩 · 读过"),
  cover("read",[389,740,258,383],"根鸟","曹文轩 · 读过"),
];
export const wish = [
  cover("read",[711,740,265,383],"挪威的森林","村上春树 · 想读"),
  cover("read",[1038,740,261,383],"黄金时代","王小波 · 想读"),
  cover("read",[1364,740,259,383],"爱你就像爱生命","王小波 · 想读"),
];

export const films = [
  still("norwegian","挪威的森林","《挪威的森林》剧照，两人在树荫下交谈","原著从大二排到了研一，倒是电影先插了队。"),
  still("fall","蜘蛛侠：平行宇宙","迈尔斯从纽约的楼顶跃下","我最喜欢的两部蜘蛛侠电影之一。另一部，往右翻。"),
  still("brooklyn","蜘蛛侠：纵横宇宙","迈尔斯和格温并肩坐在倒悬的城市下","两部都看过了，等着《蜘蛛侠：超越宇宙》。"),
];
export const series = [
  still("ling","灵笼","《灵笼》中的白月魁与伙伴们","惦记着《灵笼》后面的故事，等《落子无悔》。"),
  still("moon","赛博朋克：边缘行者","露西在夜之城仰望升空的火箭","最喜欢第一部。夜之城的霓虹，还有露西想去的月球。"),
  still("siblings","鬼灭之刃","《鬼灭之刃》立志篇的炭治郎和祢豆子","现在最惦记的，还是无限城篇的后续。"),
  still("eren","进击的巨人","艾伦与调查兵团群像","大二下学期，期末考还没结束，我就惦记着考完补《巨人》。"),
  cover("film",[1043,777,490,712],"斗破苍穹","小时候熬夜追漫画，等动画演到这一战，当年那个小孩都读研了。"),
];
export const games = [
  still("elden","艾尔登法环","《艾尔登法环》交界地与黄金树","我玩得最久的单机游戏。交界地那么大，藏着一个又一个史诗故事，还有一个又一个让人头疼的地下迷宫。"),
  {src:"/interests/delta.webp",title:"三角洲行动",alt:"《三角洲行动》里掠过城区的直升机",caption:"约我开黑就打这个。刚开始特别迷全面战场，后来还是觉得搜打撤耐玩。闲下来打两把挺解压，大红被抢了就另当别论了。"},
  cover("play",[970,86,510,248],"造梦西游 OL","从六年级玩到大一，高二还当过仙盟副盟主。高考那几天，盟主大哥一边在厂里上班，一边帮我做活动。"),
  cover("play",[433,420,511,246],"泰拉瑞亚","小学就在手机上玩到了《泰拉瑞亚》。这么一想，我这童年也算是有品了。"),
  cover("play",[433,86,512,248],"黑神话：悟空","说到西游，我的游戏单里还有《造梦西游 OL》。"),
  cover("play",[973,420,505,246],"永劫无间","以前玩过《永劫无间》，也没少和实验室的朋友们一起打《无畏契约》。"),
];
export const food = [
  {src:"/interests/guizhou.webp",title:"贵州烙锅",alt:"铁板上铺着豆腐、洋芋和四季豆，旁边放着几碟蘸料",caption:"我是贵州遵义人。来贵州，烙锅、羊肉粉、洋芋粑都得试试。至于折耳根，我从小就吃不太来。"},
  {src:"/interests/taste.webp",title:"回遵义吃什么",alt:"从酸汤鱼到糯米饭，十二格贵州美食照片",caption:"辣子鸡必须得是油浸的。肠旺面、酸汤鱼、豆花面、鸭溪凉粉……这份单子我还能接着往下写。"},
];
