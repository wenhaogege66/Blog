import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Props = { title: string; caption: string; href: string; label: string };

export default function SectionTitle({title, caption, href, label}: Props) {
  return (
    <div className="section-title">
      <h2>
        <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden shapeRendering="crispEdges">
          <path d="M8 0H10V4H12V6H14V8H18V10H14V12H12V14H10V18H8V14H6V12H4V10H0V8H4V6H6V4H8Z"/>
        </svg>
        {title}<span lang="en">{caption}</span>
      </h2>
      <Link prefetch={false} href={href}>{label}<ArrowUpRight size={17} aria-hidden /></Link>
    </div>
  );
}
