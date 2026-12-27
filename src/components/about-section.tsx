import Image from "next/image";
import SectionTitle from "./section-title";

export default function AboutSection() {
  return (
    <section id="about" className="wrap home-block">
      <SectionTitle title="关于我" caption="ABOUT" href="/experience" label="我的经历" />
      <div className="portrait">
        <Image src="/wenhaogege.jpeg" alt="Wenhao 的头像" width={108} height={108} unoptimized />
        <div>
          <p>下一件喜欢的东西，能预测吗？一次学习结束，除了用了多久，还值得记下什么？</p>
          <p>我在浙江大学学习软件工程。用推荐模型研究第一个问题，也做了个叫「学迹」的小工具，试着回答第二个。合上电脑后，我喜欢健身、看动画，也爱翻翻历史书。</p>
        </div>
      </div>
    </section>
  );
}
