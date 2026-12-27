import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAllPosts, getAllTags } from "@/lib/blog";
import Archive from "./archive";
import "./archive.css";

const title = "文章";
const description = "文豪的开发笔记，记录做项目时遇到的问题、设计选择和实现细节。";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "文章 · Wenhao",
    description,
    type: "website",
    url: "/blog",
    images: ["/afterglow.jpg"],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/afterglow.jpg"] },
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <main id="main" className="archive-page wrap">
      <Link href="/#blog" className="archive-return">
        <ArrowLeft size={16} aria-hidden /> 返回首页
      </Link>
      <header className="archive-masthead">
        <div>
          <div className="archive-kicker" lang="en">FIELD NOTES</div>
          <h1>文章<span>.</span></h1>
        </div>
        <div className="archive-sky" aria-hidden />
      </header>
      <Archive posts={posts} tags={getAllTags(posts)} />
    </main>
  );
}
