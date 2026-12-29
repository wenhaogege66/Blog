import credits from "@/lib/credits.json";
import { ArrowUp, ArrowUpRight, Github, Mail } from "lucide-react";

export default function ContactSection() {
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="footer-inner">
          <div>
            <p className="kicker" lang="en">GET IN TOUCH</p>
            <h2>有想法？一起折腾<span>。</span></h2>
            <div className="contact-links">
              <a href="mailto:wenhaogege66@gmail.com"><Mail size={18} /> wenhaogege66@gmail.com</a>
              <a href="https://github.com/wenhaogege66" target="_blank" rel="noopener noreferrer"><Github size={18} /> GitHub <ArrowUpRight size={15}/></a>
            </div>
          </div>
          <a href="#main" className="to-top" aria-label="返回顶部"><ArrowUp size={24} /></a>
        </div>
        <details className="picture-sources">
          <summary>图片出处</summary>
          <ul>
            {credits.map(entry=>(
              <li key={entry.href}>
                <a href={entry.href} target="_blank" rel="noopener noreferrer">
                  {entry.title} <ArrowUpRight size={13} aria-hidden />
                  <span>{entry.by}</span>
                </a>
              </li>
            ))}
            <li><a href="https://www.medeo.app/" target="_blank" rel="noopener noreferrer">Medeo <ArrowUpRight size={13} aria-hidden /><span>ONE2X · 产品官网</span></a></li>
          </ul>
          <p>书单、专辑、游戏与家乡美食选自我的个人收藏。剧照、插画和封面版权归各自权利人所有。</p>
        </details>
        <div className="credit"><span>© {new Date().getFullYear()} Wenhao</span><span>杭州 · HANGZHOU</span></div>
      </div>
    </footer>
  );
}
