import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SceneCover from "./scene-cover";

const milestones = [
  { year:"2026", title:"从软件工程到计算机研究生", organization:"浙江大学",
    details:"本科毕设做了 DISCO，研究怎样从过去的喜好预测下一次选择。六月从软件工程专业毕业后，我留在浙大继续读研，也开始接触表格基础模型和金融智能。",
    link:"/projects", action:"看看我的项目" },
  { year:"2025", title:"做一款能听懂人话的剪辑工具", organization:"ONE2X · 研发实习生",
    details:"四月到七月，我加入了做 AI 视频的创业团队，参与 Medeo 的开发和公测。从用户说出想法，到视频生成任务一步步跑起来，我的工作集中在后端、AI 工作流和智能体上。",
    link:"/projects#medeo", action:"了解 Medeo" },
  { year:"2025", title:"站到讲台这一边", organization:"浙江大学启真交叉学科创新创业实验室",
    details:"在 X-Lab 担任软件团队负责人，和不同专业的同学一起做项目，组织校友分享和创新创业交流。这一年，我还获得了浙江大学计算机学院“校园明星”称号。",
    image:"xlab", alt:"X-Lab 入院仪式的合影" },
  { year:"2024", title:"画一个图形，也要写测试", organization:"华为 · HarmonyOS 菁英班",
    details:"暑期实习期间，我参与了 OpenHarmony 图形子系统中部分绘图接口的开发和测试。做完结题答辩，拿到了华为 HarmonyOS 菁英班二等奖学金。" },
  { year:"2024", title:"带「量子云桥」去比赛", organization:"Q-Cloud · 项目负责人",
    details:"我和队友把量子电路搬上了可交互的画布。项目拿到浙江省创业大赛金奖，还进了浙大紫金创业园。同年，我也和团队一起获得了中国国际大学生创新大赛金奖。",
    image:"competition", alt:"浙江省国际大学生创新大赛现场的团队合影" },
  { year:"2023", title:"在杭州亚运会做志愿者", organization:"媒体运行",
    details:"除了上课和做项目，我还参与了杭州亚运会的媒体运行志愿服务，也在西湖论剑做过志愿者。" },
  { year:"2022", title:"在杭州开学了", organization:"浙江大学 · 软件工程本科",
    details:"从写程序、学数据结构到和大家一起做数据库。大学四年里，我也开始试着自己找题目、拉队伍，把作品讲给更多人听。",
    link:"/life", action:"翻翻大学相册" },
];

export default function ExperienceSection() {
  return (
    <main id="main" className="experience-page">
      <SceneCover scene="experience" title="我的经历" caption="EXPERIENCE" back="about" />
      <div className="journey wrap content-pad">
        {milestones.map(({year,title,organization,details,image,alt,link,action}) => (
          <section key={title}>
            <time dateTime={year}>{year}</time>
            <div>
              <p className="organization">{organization}</p>
              <h2>{title}</h2>
              <p>{details}</p>
              {link && <Link href={link} className="arrow-link">{action} <ArrowUpRight size={17} /></Link>}
            </div>
            {image && <Image src={"/life/"+image+"-small.webp"} alt={alt} width={740} height={520} unoptimized />}
          </section>
        ))}
      </div>
    </main>
  );
}
