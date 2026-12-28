import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main id="main" className="wrap not-found">
      <p className="kicker">404</p>
      <h1>纸飞机飞偏了。</h1>
      <Link href="/" className="arrow-link"><ArrowLeft size={16} /> 回到首页</Link>
    </main>
  );
}
