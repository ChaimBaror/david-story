import type { MetadataRoute } from "next";
import { getContentProvider } from "@/lib/content";

const BASE = "https://david-story.vercel.app";

/** Home, privacy, and every story — with per-language alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getContentProvider().listSlugs();
  const languages = (path: string) => ({
    en: `${BASE}${path}?native=en&target=he`,
    he: `${BASE}${path}?native=he&target=en`,
    es: `${BASE}${path}?native=es&target=he`,
    fr: `${BASE}${path}?native=fr&target=he`,
  });
  return [
    {
      url: BASE,
      changeFrequency: "weekly",
      priority: 1,
      alternates: { languages: languages("/") },
    },
    { url: `${BASE}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    ...slugs.map((slug) => ({
      url: `${BASE}/story/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: { languages: languages(`/story/${slug}`) },
    })),
  ];
}
