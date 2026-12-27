"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize, Pause, Play, RotateCcw, X, Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/theme-context";

function Sky() {
  return (
    <div className="sky" aria-hidden>
      <div className="sky-art" />
      <div className="sky-light" />
      <div className="sky-stars">
        {Array.from({ length: 17 }, (_, n) => (
          <i key={n} style={{
            left: (4 + n * 41 % 92) + "%",
            top: (9 + n * 19 % 31) + "%",
            animationDelay: (-n * .87) + "s",
          }} />
        ))}
        <span className="meteor" /><span className="meteor second" />
      </div>
    </div>
  );
}

const session = 25 * 60;
const pair = (n: number) => String(n).padStart(2, "0");
const duration = (seconds: number) => pair(Math.floor(seconds / 60)) + ":" + pair(seconds % 60);

export default function Skyline() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const [still, setStill] = useState(true);
  const [outOfView, setOutOfView] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [remaining, setRemaining] = useState(session);
  const [target, setTarget] = useState<number | null>(null);
  const {theme, toggleTheme} = useTheme();
  const running = target !== null;
  const focus = running || remaining < session;

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setStill(q.matches);
    change();
    q.addEventListener("change", change);
    const observer = new IntersectionObserver(([entry]) => setOutOfView(!entry.isIntersecting));
    observer.observe(document.getElementById("home")!);
    return () => { observer.disconnect(); q.removeEventListener("change", change); };
  }, []);

  useEffect(() => {
    if (!opened && !target) return;
    function tick() {
      const date = new Date();
      if (opened) setNow(date);
      if (target) {
        const left = Math.max(0, Math.ceil((target - date.getTime()) / 1000));
        setRemaining(left);
        if (!left) setTarget(null);
      }
    }
    tick();
    const timer = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [opened, target]);

  function timerClick() {
    if (target) {
      setRemaining(Math.max(0, Math.ceil((target - Date.now()) / 1000)));
      setTarget(null);
    } else {
      setTarget(Date.now() + (remaining || session) * 1000);
    }
  }

  const toggle = still ? "播放动效" : "暂停动效";
  return (
    <div className="skyline" data-still={still || (outOfView && !opened)} data-open={opened}>
      <Sky />
      <div className="wrap sky-controls">
        <button onClick={() => setStill(!still)} aria-label={toggle} title={toggle}>
          {still ? <Play size={15} fill="currentColor" /> : <Pause size={15} fill="currentColor" />}
        </button>
        <button title="沉浸时钟" aria-label={focus ? "沉浸模式，" + duration(remaining) : "沉浸模式"} onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}>
          <Maximize size={16} /> {focus ? duration(remaining) : "沉浸模式"}
        </button>
      </div>
      <dialog ref={dialog} className="immersion" aria-label="天台时钟" onClose={() => setOpened(false)}>
        {opened && <>
          <Sky />
          <div className="clock-tools">
            <button onClick={toggleTheme} aria-label={theme === "dark" ? "切到白天" : "切到夜晚"}>
              {theme === "dark" ? <Sun size={22}/> : <Moon size={22}/>}
            </button>
            <button onClick={() => dialog.current?.close()} aria-label="退出沉浸模式"><X /></button>
          </div>
          <div className="clock">
            <p role="status">{focus ? remaining === 0 ? "专注结束，起来走走吧。" : running ? "专注中" : "已暂停" :
              now?.toLocaleDateString("zh-CN", {month:"long", day:"numeric", weekday:"long"})}</p>
            <div className="digits" role="timer">{focus ? duration(remaining) : now && pair(now.getHours()) + ":" + pair(now.getMinutes())}</div>
            <div className="clock-actions">
              <button onClick={timerClick}>
                {running ? <Pause size={16}/> : <Play size={16}/>}
                {running ? "暂停" : remaining === 0 ? "再来一次" : focus ? "继续" : "专注 25 分钟"}
              </button>
              {focus && <button onClick={() => {setTarget(null); setRemaining(session);}} aria-label="重置并返回时钟"><RotateCcw size={16}/></button>}
            </div>
            {focus && <p className="clock-note">计时期间请保留首页</p>}
          </div>
        </>}
      </dialog>
    </div>
  );
}
