import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* intensive compression — tree-shake icon imports, no fingerprint header,
     production compression on (default, explicit for clarity). */
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
