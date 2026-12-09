import type { MetadataRoute } from "next";
import { PAPERS } from "@/content";
import { SITE_URL } from "@/lib/site";

// Regenerated on every build; add new papers to src/content and they appear here automatically.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/missions`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    ...PAPERS.map((paper) => ({
      url: `${SITE_URL}/missions/${paper.id}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/field-guide`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/deepest-in-space`, lastModified, changeFrequency: "daily", priority: 0.4 },
  ];
}
