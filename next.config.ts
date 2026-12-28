import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    // Old links still lead to Wenhao, but no articles are served.
    return [{ source: "/blog/:path*", destination: "/", permanent: false }];
  },
};

export default nextConfig;
