"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Github, Menu, Moon, Pause, Play, Sun, X } from "lucide-react";
import { useTheme } from "@/contexts/theme-context";
import SceneAudio from "./scene-audio";

const links = [
  { name: "首页", id: "home", path: "/#home" },
  { name: "项目", id: "projects", path: "/projects" },
  { name: "关于我", id: "about", path: "/#about" },
  { name: "经历", id: "experience", path: "/experience" },
  { name: "爱好", id: "hobbies", path: "/#hobbies" },
  { name: "生活", id: "life", path: "/life" },
];

function Mark() {
  return (
    <svg className="emblem" width="48" height="37" viewBox="0 0 63 44" aria-hidden="true" fill="currentColor">
      <path d="M10 3h11l-6 25L31 9l1-6h11l-6 25L53 9l1-6h9l-3 15-19 23H27l3-13-12 13H2z" />
    </svg>
  );
}

export default function Navigation({tracks}:{tracks:Record<string,string>}) {
  const path = usePathname();
  const home = path === "/";
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const { theme, toggleTheme, still, toggleMotion } = useTheme();
  const motionLabel = still ? "播放动效" : "暂停动效";
  const label = theme === "dark" ? "切到白天" : "切到夜晚";

  useEffect(() => {
    const sections = home
      ? ["home", "projects", "about", "hobbies", "life", "contact"].map(id => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
      : [];
    let frame = 0;
    let remeasure = true;
    let total = 0;
    let positions: number[] = [];
    let displayed = "";
    let pinned: boolean | undefined;
    function update() {
      frame = 0;
      const { scrollY, innerHeight } = window;
      if (remeasure) {
        total = document.documentElement.scrollHeight - innerHeight;
        positions = sections.map(s => s.getBoundingClientRect().top + scrollY - innerHeight * .5);
        remeasure = false;
      }
      header.current?.style.setProperty("--read", String(total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0));
      if (pinned !== (scrollY > 40)) {
        pinned = scrollY > 40;
        setScrolled(pinned);
      }
      if (home) {
        let index = 0;
        while (index+1 < positions.length && positions[index+1] <= scrollY) index++;
        const id = total - scrollY < 3 ? "contact" : sections[index]?.id ?? "home";
        if (id !== displayed) {
          displayed = id;
          setActive(id);
        }
      }
    }
    function scroll() { if (!frame) frame = requestAnimationFrame(update); }
    function measure() { remeasure = true; scroll(); }
    if (home && location.hash === "#blog") history.replaceState(history.state, "", location.pathname + location.search);
    const size = new ResizeObserver(measure);
    size.observe(document.body);
    sections.forEach(section => size.observe(section));
    update();
    window.addEventListener("scroll", scroll, {passive:true});
    window.addEventListener("resize", measure);
    window.addEventListener("pageshow", measure);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pageshow", measure);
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
            <Link key={id} href={home && (id==="projects" || id==="life") ? "/#"+id : href} prefetch={false}
              aria-current={id === current ? "location" : undefined}
              onClick={close}>{name}</Link>
          ))}
          <a className="mobile-contact" href="#contact" onClick={close}>联系我</a>
        </nav>
        <div className="bar-tools">
          <a aria-label="GitHub 个人主页" title="GitHub" className="icon-btn" href="https://github.com/wenhaogege66" target="_blank" rel="noopener noreferrer">
            <Github size={22} />
          </a>
          {home && Object.keys(tracks).length>0 && <SceneAudio tracks={tracks}/>}
          <button className="icon-btn pause-fx with-js" type="button" onClick={toggleMotion} title={motionLabel} aria-label={motionLabel}>
            {still ? <Play size={18} /> : <Pause size={18} />}
          </button>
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
