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
        <div className="credit"><span>© {new Date().getFullYear()} Wenhao</span><span>杭州 · HANGZHOU</span></div>
      </div>
    </footer>
  );
}
