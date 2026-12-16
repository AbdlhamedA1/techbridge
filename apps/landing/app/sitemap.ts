import type { MetadataRoute } from "next";

import { siteUrl } from "../lib/seo";

/** Only public, indexable routes belong here. Auth screens are noindex. */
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
