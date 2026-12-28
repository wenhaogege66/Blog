"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light";
type Settings = {
  theme: Theme;
  toggleTheme(): void;
  still: boolean;
  toggleMotion(): void;
};

const ThemeContext = createContext<Settings | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme,setTheme] = useState<Theme>("dark");
  const [still,setStill] = useState(true);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      let paused = mq.matches;
      try { paused ||= localStorage.getItem("wenhao-still") === "1"; } catch {}
      setStill(paused);
      document.documentElement.dataset.still = String(paused);
    }
    sync();
    mq.addEventListener("change",sync);
    return () => mq.removeEventListener("change",sync);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try { localStorage.setItem("theme",next); } catch {}
  }

  function toggleMotion() {
    document.documentElement.dataset.still = String(!still);
    setStill(!still);
    try { localStorage.setItem("wenhao-still",still ? "0" : "1"); } catch {}
  }

  return <ThemeContext.Provider value={{theme,toggleTheme,still,toggleMotion}}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used within a ThemeProvider");
  return value;
}
