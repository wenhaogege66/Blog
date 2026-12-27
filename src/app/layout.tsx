import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import { ThemeProvider } from "@/contexts/theme-context";
import Navigation from "@/components/navigation";
import ContactSection from "@/components/contact-section";

const title = "Wenhao · 文豪的个人博客";
const description = "我是 Wenhao，研究时序推荐，开发学习工具和有游戏感的应用。这里收集了我的公开项目、技术文章和生活片段。";

export const metadata: Metadata = {
  metadataBase: new URL("https://wenhaogege.dpdns.org"),
  title: { default: title, template: "%s · Wenhao" },
  description,
  keywords: ["wenhaogege", "文豪", "Wenhao", "Full Stack Developer", "Next.js", "HarmonyOS", "ArkTS", "AI", "时序推荐", "软件工程"],
  authors: [{ name: "wenhaogege", url: "https://github.com/wenhaogege66" }],
  creator: "wenhaogege",
  publisher: "wenhaogege",
  openGraph: {
    type: "website", locale: "zh_CN", url: "/", title, description,
    siteName: "Wenhao", images: [{ url: "/afterglow.jpg", width: 1200, height: 630, alt: "月光下，天台上的开发者和猫" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/afterglow.jpg"] },
};

// Restore only an explicit choice. Never hide the page while React hydrates.
const restoreTheme = "try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch{}";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" data-theme="dark" suppressHydrationWarning>
      <head><link rel="alternate" type="application/rss+xml" title="Wenhao" href="/feed.xml" /><script dangerouslySetInnerHTML={{ __html: restoreTheme }} /></head>
      <body>
        <noscript><style>{".menu-trigger,.theme-switch,.bar-divider,.sky-controls,.archive-controls,.archive-topics,.reader-discussion button,.reader-body figcaption button{display:none!important}"}</style></noscript>
        <ThemeProvider>
          <a href="#main" className="skip-link">跳转到正文</a>
          <Navigation />
          {children}
          <ContactSection />
        </ThemeProvider>
      </body>
    </html>
  );
}
