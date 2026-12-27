"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, List, MessageSquare } from "lucide-react";

const Comments = dynamic(() => import("@/components/ui/giscus-comments"), {
  loading: () => <p role="status">正在加载评论…</p>,
  ssr: false,
});

export function Discussion() {
  const [open, setOpen] = useState(false);
  return open ? <Comments /> : (
    <button id="comments" type="button" onClick={() => setOpen(true)}>
      <MessageSquare size={16} aria-hidden /> 加载评论
    </button>
  );
}

export function CopyCode() {
  const button = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState("复制");
  useEffect(() => {
    if (status === "复制") return;
    const timer = window.setTimeout(() => setStatus("复制"), 2400);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    const source = button.current?.closest("figure")?.querySelector("pre")?.textContent;
    if (!source) return;
    try {
      await navigator.clipboard.writeText(source);
      setStatus("已复制");
    } catch {
      setStatus("请手动复制");
    }
  }

  return (
    <button type="button" ref={button} onClick={copy} aria-live="polite">
      {status === "已复制" ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
      {status}
    </button>
  );
}

export function Contents() {
  const [links, setLinks] = useState<{ id: string; text: string }[]>([]);
  const [current, setCurrent] = useState("");
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    // Use the rendered IDs. This also handles inline formatting and duplicate headings.
    const headings = Array.from(document.querySelectorAll<HTMLElement>(".reader-body h2[id]"));
    setLinks(headings.map((el) => ({ id: el.id, text: el.textContent || "" })));
    if (!headings.length) return;
    function update() {
      const active = headings.filter((el) => el.getBoundingClientRect().top <= 160).at(-1);
      setCurrent(active?.id ?? "");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!links.length) return null;
  const list = (
    <nav aria-label="文章目录">
      {links.map(({ id, text }) => (
        <a key={id} href={`#${id}`} aria-current={id === current ? "location" : undefined}
          onClick={() => { if (menu.current) menu.current.open = false; }}>
          {text}
        </a>
      ))}
      <a href="#discussion" onClick={() => { if (menu.current) menu.current.open = false; }}>
        留言
      </a>
    </nav>
  );

  return (
    <aside className="reader-contents">
      <div>
        <strong><List size={16} aria-hidden /> 文章目录</strong>
        {list}
      </div>
      <details ref={menu}>
        <summary>文章目录</summary>
        {list}
      </details>
    </aside>
  );
}
