import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async headers() {
    // Reuse the stills while moving between the home page and each section.
    return ["/visuals/:file*", "/interests/:file*", "/art/:file*", "/medeo/:file*", "/motion/:file*"].map(source => ({
      source, headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
    }));
  },
  async redirects() {
    // Old links still lead to Wenhao, but no articles are served.
    return [{ source: "/blog/:path*", destination: "/", permanent: false }];
  },
};

export default nextConfig;
