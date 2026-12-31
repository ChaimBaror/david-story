import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoryClient } from "@/components/StoryClient";
import { parseLang } from "@/lib/lang-params";
import { getRepo } from "@/lib/repo";

export function generateStaticParams(): { slug: string }[] {
  return getRepo()
    .list()
    .map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const story = getRepo().getBySlug(slug);
  if (!story) return {};
  const title = story.titles.he;
  const description = story.summaries?.he ?? title;
  const images = story.coverImage ? [story.coverImage] : undefined;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `/story/${slug}`,
      type: "article",
      locale: "he_IL",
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
  const native = parseLang(query.native, "he");
  const target = parseLang(query.target, "en");

  const story = getRepo().getBySlug(slug);
  if (!story) notFound();

  return <StoryClient story={story} native={native} target={target} />;
}
