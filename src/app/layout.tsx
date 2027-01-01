import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import { ThemeProvider } from "@/contexts/theme-context";
import PointerLight from "@/components/pointer-light";
import Navigation from "@/components/navigation";
import ContactSection from "@/components/contact-section";
import { scenes } from "@/lib/scenes";
import streams from "@/lib/streams.json";

const title = "文豪 Wenhao · 做自己人生的甲方";
const description = "做自己人生的甲方。我是文豪，浙大计算机研究生。来看看我在 ONE2X 参与的 Medeo、开源项目、喜欢的作品和旅行照片。";
const images = [{ url: "/visuals/lucy.webp", width: 1920, height: 1080, alt: "《赛博朋克：边缘行者》第一季 · 露西" }];

export const metadata: Metadata = {
  metadataBase: new URL("https://wenhaogege.dpdns.org"),
  title: { default: title, template: "%s · 文豪 Wenhao" },
  description,
  authors: [{ name: "文豪", url: "https://github.com/wenhaogege66" }],
  openGraph: {
    type: "website", locale: "zh_CN", url: "/", title, description, siteName: "Wenhao", images,
  },
  twitter: { card: "summary_large_image", title, description, images },
};

const restoreTheme = "try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light';if(localStorage.getItem('wenhao-still')==='1')document.documentElement.dataset.still='true'}catch{}";
// Start the cover alongside CSS. Give the page and controls a short head
// start on narrow connections. If the player gets there first, it takes
// over immediately. Either way there is only one opening request.
const intro = streams["/motion/pv/edge.mp4"];
const reserveShots = `if(location.pathname==='/' && !document.documentElement.dataset.still && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const view=new URLSearchParams(location.search).get('view');
  if(view!=='still')document.documentElement.dataset.reel=(view==='film'||view==='art')?view:'pv';
  if(document.documentElement.dataset.reel==='pv' && (!location.hash || location.hash==='#home')){
    const cover=document.createElement('link');
    cover.rel='preload';cover.as='image';cover.href='/motion/pv/edge.webp';cover.fetchPriority='high';
    document.head.append(cover);
    const MS=window.MediaSource||window.ManagedMediaSource;
    const link=navigator.connection;
    if(!document.hidden && !link?.saveData && !link?.effectiveType?.includes('2g') &&
       MS?.isTypeSupported?.('video/mp4; codecs="${intro.codec}"')){
      const path='${intro.start}',controller=new AbortController();
      let request;
      const read=()=>request??=fetch(path,{mode:'same-origin',redirect:'error',priority:'low',
        signal:controller.signal}).catch(()=>null);
      const cut=window.__firstCut={path,controller,read};
      setTimeout(()=>{
        if(window.__firstCut===cut && !document.hidden && location.pathname==='/' &&
           document.documentElement.dataset.still!=='true' && (!location.hash || location.hash==='#home'))read();
      },125);
    }
  }
}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Only explicitly published audio belongs on the site. Full-size PVs and
  // working files in source-media never enter this list or the build.
  const tracks:Record<string,string>={};
  for(const {key} of scenes) {
    const track=["m4a","mp3"].map(ext=>"/motion/pv/"+key+"."+ext)
      .find(url=>existsSync(join(process.cwd(),"public",url)));
    if(track) tracks[key]=track;
  }
  return (
    <html lang="zh-CN" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: restoreTheme+reserveShots }} /></head>
      <body>
        <noscript><style>{`
          .with-js{display:none!important}
          @media(max-width:830px) {
            .mast{position:absolute}
            .nav-list{display:flex;justify-content:space-between;gap:0;padding:5px var(--gutter)}
            .nav-list a{padding:0;font-size:13px}
            .hero-inner{padding-top:136px}
          }
        `}</style></noscript>
        <ThemeProvider>
          <a href="#main" className="skip-link">跳到正文</a>
          <PointerLight />
          <Navigation tracks={tracks} />
          {children}
          <ContactSection />
        </ThemeProvider>
      </body>
    </html>
  );
}
