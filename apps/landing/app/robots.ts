import type { MetadataRoute } from "next";

import { siteUrl } from "../lib/seo";

// A static export needs this route to be prerendered.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/login", "/register", "/verify-email"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
