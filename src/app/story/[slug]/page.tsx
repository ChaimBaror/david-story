import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryClient } from "@/components/StoryClient";
import { parseLang } from "@/lib/lang-params";
import { normalizeLanguagePair } from "@/lib/language-prefs";
import { getContentProvider } from "@/lib/content";

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = await getContentProvider().listSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const story = await getContentProvider().getStory(slug);
  if (!story) return {};
  // English-first metadata; hreflang alternates seed each language.
  const title = story.titles.en;
  const description = story.summaries?.en ?? title;
  const images = story.coverImage ? [story.coverImage] : undefined;
  return {
    title,
    description,
    alternates: {
      canonical: `/story/${slug}`,
      languages: {
        en: `/story/${slug}?native=en&target=he`,
        he: `/story/${slug}?native=he&target=en`,
        es: `/story/${slug}?native=es&target=he`,
        fr: `/story/${slug}?native=fr&target=he`,
        "x-default": `/story/${slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `/story/${slug}`,
      type: "article",
      locale: "en_US",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function StoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const { native, target } = normalizeLanguagePair(
    parseLang(query.native, "en"),
    parseLang(query.target, "he"),
  );

  const story = await getContentProvider().getStory(slug);
  if (!story) notFound();

  return <StoryClient story={story} native={native} target={target} />;
}
