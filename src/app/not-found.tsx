import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main id="main" className="wrap subpage">
      <div className="subhead">
        <div><p>404 · NOT FOUND</p><h1>迷路了<span>.</span></h1></div>
      </div>
      <Link href="/" className="go-home"><ArrowLeft size={16} /> 回到首页</Link>
    </main>
  );
}
