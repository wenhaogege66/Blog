import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeHighlight from "rehype-highlight";
import { CopyCode } from "@/app/blog/[slug]/reading-tools";

const components: Components = {
  h1: ({ children, id }) => <h2 id={id}>{children}</h2>,
  a: ({ children, href, title }) => {
    const external = /^https?:\/\//i.test(href || "");
    return (
      <a href={href} title={title} target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}>
        {children}
      </a>
    );
  },
  pre: ({ node, children }) => {
    const code = node?.children.find((child) => child.type === "element" && child.tagName === "code");
    const classes = code?.type === "element" ? code.properties.className : null;
    const language = Array.isArray(classes)
      ? classes.map(String).find((cls) => cls.startsWith("language-"))?.slice(9)
      : undefined;
    return (
      <figure>
        <figcaption>{language || "text"}<CopyCode /></figcaption>
        <pre tabIndex={0} aria-label={`${language || "文本"}代码块`}>{children}</pre>
      </figure>
    );
  },
  table: ({ children }) => (
    <div className="reader-table" role="region" aria-label="表格" tabIndex={0}>
      <table>{children}</table>
    </div>
  ),
  img: ({ src, alt, title }) => (
    typeof src === "string" && src
      // Markdown allows external hosts and images with unknown dimensions.
      // eslint-disable-next-line @next/next/no-img-element
      ? <img src={src} alt={alt || ""} title={title} loading="lazy" decoding="async" />
      : null
  ),
};

export default function MarkdownRenderer({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[
        rehypeRaw, rehypeSanitize, rehypeSlug,
        [rehypeHighlight, { aliases: { typescript: ["tsx"], javascript: ["jsx"] } }],
      ]}
      components={components}
    >
      {content}
    </ReactMarkdown>
  );
}
