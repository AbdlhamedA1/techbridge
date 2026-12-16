import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The design system ships TypeScript source; Next compiles it for us.
  transpilePackages: ["@techbridge/ui"],
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
