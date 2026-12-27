import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  author: string;
  image?: string;
  published: boolean;
  content: string;
  readingTime: number;
}

export type BlogPostMeta = Omit<BlogPost, "content">;

// Approximate reading speed separately for Chinese and space-delimited text.
function estimateMinutes(content: string) {
  const han = content.match(/\p{Script=Han}/gu)?.length ?? 0;
  const words = content.replace(/\p{Script=Han}/gu, " ").match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(han / 400 + words / 200));
}

const postsDirectory = path.join(process.cwd(), "content/posts");

export function getPostSlugs(): string[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }
  return fs.readdirSync(postsDirectory).filter((name) => name.endsWith(".md"));
}

export function getPostBySlug(slug: string): BlogPost | null {
  try {
    const realSlug = slug.replace(/\.md$/, "");
    if (!realSlug || /[/\\]/.test(realSlug)) return null;
    const fullPath = path.join(postsDirectory, `${realSlug}.md`);
    
    if (!fs.existsSync(fullPath)) {
      return null;
    }

    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    if (data.published !== undefined && data.published !== true) return null;
    const readingTime = Number.isFinite(data.readingTime) && data.readingTime > 0
      ? Math.ceil(data.readingTime)
      : estimateMinutes(content);

    return {
      slug: realSlug,
      title: data.title || "",
      date: data.date instanceof Date ? data.date.toISOString().slice(0, 10) : data.date || "",
      excerpt: data.excerpt || "",
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      author: data.author || "wenhaogege",
      image: data.image && (!data.image.startsWith("/") || fs.existsSync(path.join(process.cwd(), "public", data.image)))
        ? data.image : "/afterglow.jpg",
      published: true,
      content,
      readingTime,
    };
  } catch (error) {
    console.error(`Error reading post ${slug}:`, error);
    return null;
  }
}

export function getAllPosts(): BlogPostMeta[] {
  const slugs = getPostSlugs();
  const posts = slugs
    .map((slug) => getPostBySlug(slug))
    .filter((post): post is BlogPost => post !== null && post.published)
    .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));

  // Return only metadata, not full content
  return posts.map(({ slug, title, date, excerpt, tags, author, image, published, readingTime }) =>
    ({ slug, title, date, excerpt, tags, author, image, published, readingTime })
  );
}

export function getPostsByTag(tag: string): BlogPostMeta[] {
  const allPosts = getAllPosts();
  return allPosts.filter((post) =>
    post.tags.map((t) => t.toLowerCase()).includes(tag.toLowerCase())
  );
}

export function getAllTags(allPosts = getAllPosts()): { tag: string; count: number }[] {
  const tagCounts: Record<string, number> = {};

  allPosts.forEach((post) => {
    new Set(post.tags.map((tag) => tag.toLowerCase())).forEach((normalizedTag) => {
      tagCounts[normalizedTag] = (tagCounts[normalizedTag] || 0) + 1;
    });
  });

  return Object.entries(tagCounts)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);
}

export async function markdownToHtml(markdown: string): Promise<string> {
  const result = await remark()
    .use(remarkGfm) // GitHub Flavored Markdown
    .use(remarkHtml)
    .process(markdown);

  return result.toString();
}

export function getRecentPosts(limit: number = 5): BlogPostMeta[] {
  const allPosts = getAllPosts();
  return allPosts.slice(0, limit);
}

export function getRelatedPosts(currentSlug: string, limit: number = 3): BlogPostMeta[] {
  const currentPost = getPostBySlug(currentSlug);
  if (!currentPost) return [];

  const allPosts = getAllPosts().filter((post) => post.slug !== currentSlug);
  
  // Find posts with similar tags
  const relatedPosts = allPosts
    .map((post) => {
      const commonTags = post.tags.filter((tag) =>
        currentPost.tags.includes(tag)
      ).length;
      return { ...post, commonTags };
    })
    .filter((post) => post.commonTags > 0)
    .sort((a, b) => b.commonTags - a.commonTags)
    .slice(0, limit);

  // If we don't have enough related posts, fill with recent posts
  if (relatedPosts.length < limit) {
    const additionalPosts = allPosts
      .filter((post) => !relatedPosts.find((rp) => rp.slug === post.slug))
      .slice(0, limit - relatedPosts.length);
    
    return [...relatedPosts, ...additionalPosts];
  }

  return relatedPosts;
}
