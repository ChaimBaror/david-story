import { notFound } from "next/navigation";
import { StoryClient } from "@/components/StoryClient";
import { parseLang } from "@/lib/lang-params";
import { getRepo } from "@/lib/repo";

export function generateStaticParams(): { slug: string }[] {
  return getRepo()
    .list()
    .map((story) => ({ slug: story.slug }));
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
