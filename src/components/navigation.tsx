"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Github, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/contexts/theme-context";

const links = [
  { name: "首页", id: "home", path: "/#home" },
  { name: "项目", id: "projects", path: "/projects" },
  { name: "经历", id: "experience", path: "/experience" },
  { name: "生活", id: "life", path: "/life" },
  { name: "关于我", id: "about", path: "/#about" },
];

function Mark() {
  return (
    <svg width="49" height="36" viewBox="0 0 61 42" aria-hidden="true" fill="currentColor">
      <path d="M1 7h11l1.8 20L25.5 7h8.8l2.4 19 11-19H59L38.7 40H28.3l-2.2-18L15.3 40H4.9Z" />
      <path d="M38 8 61 0 47 17l-1-7z" fill="#ff493e" />
      <path d="m46 10 15-10-12 12-3 4z" fill="#c52a24"/>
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
  const header = useRef<HTMLElement>(null);
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "切到白天" : "切到夜晚";

  useEffect(() => {
    const sections = ["home", "projects", "about", "life", "contact"].map(id => document.getElementById(id));
    let frame = 0;
    function update() {
      frame = 0;
      const { scrollY, innerHeight } = window;
      const total = document.documentElement.scrollHeight - innerHeight;
      header.current?.style.setProperty("--read", String(total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0));
      setScrolled(scrollY > 40);
      if (home) {
        const current = sections.filter(s => s && s.getBoundingClientRect().top < innerHeight * .34).pop();
        setActive(total - scrollY < 3 ? "contact" : current?.id ?? "home");
      }
    }
    function scroll() { if (!frame) frame = requestAnimationFrame(update); }
    if (home && location.hash === "#blog") history.replaceState(history.state, "", location.pathname + location.search);
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, [home, path]);

  useEffect(() => {
    if (!open) return;
    function outside(e:Event) {
      if (e.target instanceof Node && !header.current?.contains(e.target)) setOpen(false);
    }
    function escape(e:KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      menu.current?.focus({preventScroll:true});
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const current = home ? active : path.split("/")[1];
  const close = () => setOpen(false);
  const overArt = !scrolled && !open && (home || links.some(l => l.path === path));
  return (
    <header ref={header} className={"mast" + (overArt ? " over-art" : "") + (home ? " mast-home" : "")}>
      <div className="shell bar">
        <Link href="/#home" aria-label="Wenhao 首页" className="brand" onClick={close}>
          <Mark /><span>Wenhao</span>
        </Link>
        <button ref={menu} className="menu-trigger icon-btn with-js" aria-expanded={open} aria-controls="sections"
          onClick={() => setOpen(!open)} aria-label={open ? "关闭导航" : "打开导航"}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="sections" aria-label="主导航" className={open ? "nav-list open" : "nav-list"}>
          {links.map(({name,id,path:href}) => (
            <Link key={id} href={href} prefetch={false}
              aria-current={id === current ? "location" : undefined}
              onClick={close}>{name}</Link>
          ))}
          <a className="mobile-contact" href="#contact" onClick={close}>联系我</a>
        </nav>
        <div className="bar-tools">
          <a aria-label="GitHub 个人主页" title="GitHub" className="icon-btn" href="https://github.com/wenhaogege66" target="_blank" rel="noopener noreferrer">
            <Github size={22} />
          </a>
          <button className="icon-btn with-js" onClick={toggleTheme} title={label} aria-label={label}>
            <Sun size={22} className="day-icon" /><Moon size={21} className="night-icon" />
          </button>
          <a className="bar-contact" href="#contact" onClick={close}>联系我 <ArrowUpRight size={16} /></a>
        </div>
      </div>
      <span className="read-progress" aria-hidden />
    </header>
  );
}
