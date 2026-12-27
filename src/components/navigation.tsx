"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Github, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/contexts/theme-context";

const links = [
  ["首页", "home"], ["项目", "projects"], ["文章", "blog"],
  ["关于", "about"], ["经历", "experience"], ["联系", "contact"],
] as const;

export function PixelCat() {
  return (
    <svg width="32" height="32" viewBox="0 0 16 16" fill="currentColor" aria-hidden shapeRendering="crispEdges">
      <path d="M1 2h2v1h2v1h6V3h2V2h2v10h-1v1h-2v1H4v-1H2v-1H1z" />
      <path d="M2 4h1v1h1v1H2zm12 0h-1v1h-1v1h2z" fill="#e36548" />
      <path d="M4 7h2v3H4zm6 0h2v3h-2zM7 10h2v1H7zM6 11h1v1H6zm3 0h1v1H9z" fill="#171329" />
    </svg>
  );
}

export default function Navigation() {
  const path = usePathname();
  const home = path === "/";
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "切到白天" : "切到夜晚";

  useEffect(() => {
    const sections = links.map(([, id]) => document.getElementById(id));
    const update = () => {
      setScrolled(window.scrollY > 32);
      if (!home) return;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      const current = sections.filter(s => s && s.getBoundingClientRect().top <= 140).pop();
      setActive(atEnd ? (location.hash === "#about" ? "about" : "contact") : current?.id ?? "home");
    };
    update();
    window.addEventListener("scroll", update, {passive:true});
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [home, path]);

  const current = home ? active : path.split("/")[1];
  return (
    <header className={"mast" + (home && !scrolled && !open ? " over-sky" : "")}
      onKeyDown={e => {
        if (open && e.key === "Escape") {
          setOpen(false);
          menu.current?.focus();
        }
      }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="wrap bar">
        <Link href="/#home" aria-label="Wenhao 首页" className="brand" onClick={() => setOpen(false)}>
          <PixelCat /> <span>Wenhao</span>
        </Link>
        <button ref={menu} className="menu-trigger action-icon" aria-expanded={open} aria-controls="sections"
          onClick={() => setOpen(!open)} aria-label={open ? "关闭导航" : "打开导航"}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="sections" aria-label="主导航" className={open ? "nav-list open" : "nav-list"}>
          {links.map(([name, id]) => (
            <Link key={id} href={id === "experience" ? "/experience" : "/#" + id}
              aria-current={id === current ? "location" : undefined}
              onClick={() => {setOpen(false); setActive(id);}}>{name}</Link>
          ))}
        </nav>
        <div className="bar-tools">
          <a aria-label="GitHub 个人主页" title="GitHub" className="action-icon" href="https://github.com/wenhaogege66" target="_blank" rel="noopener noreferrer">
            <Github size={21} />
          </a>
          <span className="bar-divider" />
          <button className="action-icon theme-switch" onClick={toggleTheme} title={label} aria-label={label}>
            <Sun size={21} className="day-icon" /><Moon size={20} className="night-icon" />
          </button>
        </div>
      </div>
    </header>
  );
}
