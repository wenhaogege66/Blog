// Static fallbacks and attribution links. All in-page films are served locally.
export const scenes = [
  {
    key: "edge", id: "lucy", label: "赛博朋克：边缘行者", origin: "https://press.cdprojektred.com/en/233/472",
    trailer:"https://www.netflix.com/tudum/articles/cyberpunk-edgerunners-trailer",
    description: "第一季，露西的眼睛里映着蓝光", companion: "city",
    beam: "#33eeff", secondary: "#ad61ff",
  },
  {
    key: "spider", id: "miles", label: "蜘蛛侠：纵横宇宙", origin: "https://www.imageworks.com/node/3001",
    trailer:"https://www.youtube.com/watch?v=cqGjhVJWtEg",
    description: "迈尔斯穿过红蓝相间的六边形通道", companion: "fall",
    beam: "#42edff", secondary: "#ff297b",
  },
  {
    key: "titan", id: "eren", label: "进击的巨人", origin: "https://shingeki.tv/final/",
    trailer:"https://shingeki.tv/news/archives/7879",
    description: "《进击的巨人》最终季，艾伦与调查兵团群像", companion: "wall",
    beam: "#72e4ff", secondary: "#ffba51",
  },
  {
    key: "blade", id: "siblings", label: "鬼灭之刃", origin: "https://kimetsu.com/anime/risshihen/",
    trailer:"https://kimetsu.com/anime/risshihen/news/?id=49364",
    description: "《鬼灭之刃》立志篇，灶门炭治郎与祢豆子", companion: "",
    beam: "#61f8e1", secondary: "#ff537b",
  },
] as const;

export type Scene = typeof scenes[number];
export const stillPath = (id:string) => "/visuals/" + id + ".webp";
