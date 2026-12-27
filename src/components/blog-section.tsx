import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BlogPostMeta } from "@/lib/blog";
import SectionTitle from "./section-title";

export default function BlogSection({posts}: {posts: BlogPostMeta[]}) {
  return (
    <section id="blog" className="wrap home-block">
      <SectionTitle title="最近文章" caption="FIELD NOTES" href="/blog" label="全部文章" />
      <div className="notes-list">
        {posts.map(post => (
          <Link prefetch={false} key={post.slug} href={"/blog/" + encodeURIComponent(post.slug)}>
            <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time>
            <h3>{post.title.replace(/^（AI自己搓的）/, "")}</h3>
            <span>{post.readingTime} 分钟</span>
            <ArrowUpRight size={20} aria-hidden />
          </Link>
        ))}
      </div>
    </section>
  );
}
