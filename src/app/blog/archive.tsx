"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import type { BlogPostMeta } from "@/lib/blog";

type Props = {
  posts: BlogPostMeta[];
  tags: { tag: string; count: number }[];
};

const normalize = (text: string) => text.normalize("NFKC").toLowerCase().replace(/[.\s-]+/g, "");

export default function Archive({ posts, tags }: Props) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");

  // Keep the archive statically rendered while supporting direct links and Back.
  useEffect(() => {
    function readFilters() {
      const params = new URLSearchParams(window.location.search);
      setQuery(params.get("q") || "");
      const requested = params.get("tag")?.toLowerCase();
      setTopic(tags.find(({ tag }) => tag === requested)?.tag ?? "");
    }
    readFilters();
    window.addEventListener("popstate", readFilters);
    return () => window.removeEventListener("popstate", readFilters);
  }, [tags]);

  function filter(q: string, tag: string) {
    setQuery(q);
    setTopic(tag);
    const url = new URL(window.location.href);
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    if (tag) url.searchParams.set("tag", tag);
    else url.searchParams.delete("tag");
    window.history.replaceState(null, "", url);
  }

  const terms = query.trim().split(/\s+/).map(normalize);
  const results = posts.filter((post) => {
    if (topic && !post.tags.some((tag) => tag.toLowerCase() === topic)) return false;
    const text = normalize([post.title, post.excerpt, ...post.tags].join(" "));
    return terms.every((term) => text.includes(term));
  });

  return (
    <>
      <div className="archive-controls">
        <label className="archive-search">
          <Search size={18} aria-hidden />
          <input
            type="search"
            aria-label="搜索文章标题、摘要和标签"
            placeholder="搜索标题、摘要或标签"
            value={query}
            onChange={(event) => filter(event.target.value, topic)}
          />
        </label>
        <span role="status" aria-live="polite">
          {topic || query ? "找到 " : "共 "}{results.length} 篇
        </span>
      </div>
      {tags.length > 0 && (
        <div className="archive-topics" role="group" aria-label="按标签筛选">
          <button type="button" aria-pressed={!topic} onClick={() => filter(query, "")}>
            全部
          </button>
          {tags.map(({ tag, count }) => (
            <button key={tag} type="button" aria-pressed={topic === tag}
              onClick={() => filter(query, topic === tag ? "" : tag)}>
              {tag} <span>{count}</span>
            </button>
          ))}
        </div>
      )}
      {results.length ? (
        <ol className="archive-entries">
          {results.map((post) => (
            <li key={post.slug}>
              <Link prefetch={false} href={`/blog/${encodeURIComponent(post.slug)}`}>
                <div className="archive-info">
                  <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time>
                  <span>{post.readingTime} 分钟</span>
                </div>
                <div className="archive-entry">
                  <h2>{post.title.replace(/^（AI自己搓的）/, "")}</h2>
                  <p>{post.excerpt}</p>
                  <div className="archive-labels">
                    {post.title.startsWith("（AI自己搓的）") && <span>（AI自己搓的）</span>}
                    {post.tags.map((tag) => <span key={tag}>#{tag}</span>)}
                  </div>
                </div>
                <ArrowUpRight size={24} aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <div className="archive-empty">
          <p>{posts.length ? "没有找到匹配的文章" : "暂时还没有文章"}</p>
          {(query || topic) && (
            <button type="button" onClick={() => filter("", "")}>
              <X size={15} aria-hidden /> 清除筛选
            </button>
          )}
        </div>
      )}
    </>
  );
}
