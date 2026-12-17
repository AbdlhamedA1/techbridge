import type { NextConfig } from "next";

// GitHub Pages serves the site from a subpath and cannot run a Next server, so the
// Pages build is a static export under /techbridge. Local dev keeps the root.
const pagesBase = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig = {
  output: "export",
  basePath: pagesBase,
  trailingSlash: true,
  // The design system ships TypeScript source; Next compiles it for us.
  transpilePackages: ["@techbridge/ui"],
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // A static export has no image optimiser; ship the files as they are.
    unoptimized: true,
  },
};

export default nextConfig;
