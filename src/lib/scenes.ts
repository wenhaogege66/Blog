// The four stills stay photographic/illustrative. Only the interface and the
// separate, procedurally drawn particle field move.
export const scenes = [
  {
    key: "edge", id: "lucy", label: "赛博朋克：边缘行者", origin: "https://press.cdprojektred.com/en/233/472",
    description: "第一季，露西的眼睛里映着蓝光", companion: "city",
    primary: "#e4ff36", beam: "#33eeff", secondary: "#ad61ff",
  },
  {
    key: "spider", id: "miles", label: "蜘蛛侠：纵横宇宙", origin: "https://www.imageworks.com/node/3001",
    description: "迈尔斯穿过红蓝相间的六边形通道", companion: "fall",
    primary: "#ff617b", beam: "#42edff", secondary: "#ff297b",
  },
  {
    key: "titan", id: "eren", label: "进击的巨人", origin: "https://shingeki.tv/final/",
    description: "《进击的巨人》最终季，艾伦与调查兵团群像", companion: "wall",
    primary: "#ffd084", beam: "#72e4ff", secondary: "#ffba51",
  },
  {
    key: "blade", id: "siblings", label: "鬼灭之刃", origin: "https://kimetsu.com/anime/risshihen/",
    description: "《鬼灭之刃》立志篇，灶门炭治郎与祢豆子", companion: "",
    primary: "#5affce", beam: "#61f8e1", secondary: "#ff537b",
  },
] as const;

export type Scene = typeof scenes[number];
export const stillPath = (id:string) => "/visuals/" + id + ".webp";
