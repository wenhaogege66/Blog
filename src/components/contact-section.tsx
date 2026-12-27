import { ArrowUp, Github, Mail, Rss } from "lucide-react";

export default function ContactSection() {
  return (
    <footer id="contact">
      <div className="wrap footer-inner">
        <div>
          <h2>有意思的想法？来聊聊<span>。</span></h2>
          <div className="contact-links">
            <a href="mailto:wenhaogege66@gmail.com"><Mail size={18} /> 发邮件</a>
            <a href="https://github.com/wenhaogege66" target="_blank" rel="noopener noreferrer"><Github size={18} /> GitHub</a>
            <a href="/feed.xml" title="订阅文章"><Rss size={17} /> RSS</a>
          </div>
        </div>
        <a href="#main" className="to-top" aria-label="返回顶部"><ArrowUp size={20} /></a>
      </div>
      <div className="wrap credit"><span>© {new Date().getFullYear()} Wenhao</span><a href="https://github.com/wenhaogege66/Blog">查看本站源码 ↗</a></div>
    </footer>
  );
}
