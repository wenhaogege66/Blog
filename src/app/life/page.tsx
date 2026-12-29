import { PhotoGallery } from "@/components/life-section";
import SceneCover from "@/components/scene-cover";

const description = "翻翻文豪的相册，从上海、舟山到创赛、X-Lab 和黑客松。";
export const metadata = {
  title: "生活记录", description, alternates: {canonical: "/life"},
  openGraph: {title:"生活记录 · 文豪 Wenhao", description, url:"/life", images:["/visuals/tanjiro.webp"]},
};

export default function Life() {
  return (
    <main id="main" className="life-page">
      <SceneCover scene="life" title="生活记录" caption="LIFE IN FRAMES" back="life" />
      <div className="wrap content-pad"><PhotoGallery /></div>
    </main>
  );
}
