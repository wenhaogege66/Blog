import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async headers() {
    // Reuse the stills while moving between the home page and each section.
    const art=["/visuals/:file*", "/interests/:file*", "/art/:file*", "/medeo/:file*", "/motion/:file*"].map(source => ({
      source, headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
    }));
    return [{
      source: "/:path*",
      headers: [
        {key:"Referrer-Policy",value:"no-referrer"},
        {key:"X-Content-Type-Options",value:"nosniff"},
        {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},
        // Keep in-browser previews local. Only this origin may receive data.
        {key:"Content-Security-Policy",value:"base-uri 'self'; object-src 'none'; frame-ancestors 'none'; connect-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; form-action 'self'"},
      ],
    }, ...art, {
      source: "/motion/stream/:file*",
      headers: [{key:"Cache-Control",value:"public, max-age=31536000, immutable"}],
    }];
  },
  async redirects() {
    // Old links still lead to Wenhao, but no articles are served.
    return [{ source: "/blog/:path*", destination: "/", permanent: false }];
  },
};

export default nextConfig;
