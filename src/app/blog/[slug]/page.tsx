import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUp, Clock3, Github } from "lucide-react";
import Link from "next/link";
import { getPostBySlug, getRelatedPosts, getAllPosts } from "@/lib/blog";
import MarkdownRenderer from "@/components/ui/markdown-renderer";
import { Contents, Discussion } from "./reading-tools";
import "./markdown.css";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const url = `/blog/${encodeURIComponent(post.slug)}`;
  const title = post.title;
  const description = post.excerpt;
  const images = ["/afterglow.jpg"];
  return {
    title,
    description,
    alternates: { canonical: url },
    authors: [{ name: post.author }],
    keywords: post.tags,
    openGraph: {
      title, description, url, images,
      type: "article",
      publishedTime: post.date,
      authors: [post.author],
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

// Some early entries repeat the frontmatter title as a Markdown heading.
// Keep original files and any additional headings intact.
function withoutRepeatedTitle(content: string, title: string) {
  const firstHeading = content.match(/^\s*#\s+([^\n]+)\n/);
  const normalize = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
  if (firstHeading && normalize(title) === normalize(firstHeading[1])) {
    return content.slice(firstHeading[0].length);
  }
  return content;
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const relatedPosts = getRelatedPosts(post.slug);
  const attribution = post.title.match(/^（AI自己搓的）/)?.[0] || "";
  const headline = post.title.slice(attribution.length);
  const english = !/\p{Script=Han}/u.test(headline);

  return (
    <main id="main" className="reader-page wrap">
      <Link prefetch={false} href="/blog" className="reader-back">
        <ArrowLeft size={16} aria-hidden /> 全部文章
      </Link>
      <article className="reader-article">
        <header className="reader-heading">
          <div className="reader-meta">
            <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time>
            <span><Clock3 size={14} aria-hidden />{post.readingTime} 分钟</span>
            <span>{post.author}</span>
          </div>
          <h1>
            {attribution && <small>{attribution}</small>}
            <span lang={english ? "en" : "zh-CN"}>{headline}</span>
          </h1>
          {post.tags.length > 0 && (
            <div className="reader-tags">
              {post.tags.map((tag) => (
                <Link prefetch={false} key={tag} href={`/blog?tag=${encodeURIComponent(tag)}`}>#{tag}</Link>
              ))}
            </div>
          )}
        </header>
        <Contents key={post.slug} />
        <div className="reader-body" lang={english ? "en" : "zh-CN"}>
          <MarkdownRenderer content={withoutRepeatedTitle(post.content, headline)} />
        </div>
      </article>
      <div className="reader-end">
        <a href="#main"><ArrowUp size={16} aria-hidden /> 回到顶部</a>
        <Link prefetch={false} href="/#contact">联系我 <ArrowRight size={16} aria-hidden /></Link>
      </div>
      {relatedPosts.length > 0 && (
        <section className="reader-related">
          <h2>继续阅读</h2>
          {relatedPosts.map(({ slug, title }) => (
            <Link prefetch={false} key={slug} href={`/blog/${encodeURIComponent(slug)}`}>
              {title}<ArrowRight size={18} aria-hidden />
            </Link>
          ))}
        </section>
      )}
      <section className="reader-discussion" id="discussion">
        <h2>留言</h2>
        <p>用 GitHub 账号参与讨论，也可以直接去
          <a href="https://github.com/wenhaogege66/Blog/discussions">
            <Github size={15} aria-hidden /> GitHub 讨论区
          </a>。
        </p>
        <Discussion />
      </section>
    </main>
  );
}
