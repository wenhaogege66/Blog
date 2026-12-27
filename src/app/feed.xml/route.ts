import { getAllPosts } from "@/lib/blog";

export const dynamic = "force-static";

const site = "https://wenhaogege.dpdns.org";
const escapeXml = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export function GET() {
  const items = getAllPosts().map(post => {
    const link = site + "/blog/" + encodeURIComponent(post.slug);
    const published = new Date(post.date + "T00:00:00+08:00");
    return [
      "<item>",
      "<title>" + escapeXml(post.title) + "</title>",
      "<description>" + escapeXml(post.excerpt) + "</description>",
      "<link>" + link + "</link>",
      "<guid>" + link + "</guid>",
      Number.isNaN(published.getTime()) ? "" : "<pubDate>" + published.toUTCString() + "</pubDate>",
      "</item>",
    ].join("");
  });

  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
    "<title>Wenhao · 文豪的个人博客</title>",
    "<link>" + site + "/</link>",
    '<atom:link href="' + site + '/feed.xml" rel="self" type="application/rss+xml"/>',
    "<description>开发笔记、项目设计与技术实践。</description>",
    "<language>zh-CN</language>",
    ...items,
    "</channel></rss>",
  ].join("\n"), {headers: {"Content-Type": "application/rss+xml; charset=utf-8"}});
}
