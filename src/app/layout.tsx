import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import { ThemeProvider } from "@/contexts/theme-context";
import Navigation from "@/components/navigation";
import ContactSection from "@/components/contact-section";

const title = "文豪 Wenhao · 个人主页";
const description = "浙大计算机研究生，兼职给自己当甲方。这里有我在 ONE2X 参与的 Medeo、开源项目，还有一些比赛和旅行的照片。";
const images = [{ url: "/art/rooftop.webp", width: 1200, height: 676, alt: "文豪和猫坐在杭州的天台上看晚霞" }];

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

const restoreTheme = "try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch{}";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: restoreTheme }} /></head>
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
          <Navigation />
          {children}
          <ContactSection />
        </ThemeProvider>
      </body>
    </html>
  );
}
