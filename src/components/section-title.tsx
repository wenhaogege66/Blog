import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Props = { title: string; caption: string; href: string; label: string };

export default function SectionTitle({title, caption, href, label}: Props) {
  return (
    <div className="section-title">
      <div>
        <p className="kicker" lang="en">{caption}</p>
        <h2>{title}</h2>
      </div>
      <Link className="arrow-link" prefetch={false} href={href}>{label}<ArrowUpRight size={17} aria-hidden /></Link>
    </div>
  );
}
