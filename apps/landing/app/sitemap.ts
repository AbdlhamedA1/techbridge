import type { MetadataRoute } from "next";

import { siteUrl } from "../lib/seo";

/** Only public, indexable routes belong here. Auth screens are noindex. */
// A static export needs this route to be prerendered.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
