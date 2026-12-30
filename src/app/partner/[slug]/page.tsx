import type { Metadata } from "next";
import { PartnerLoadError } from "@/components/PartnerLoadError";
import { PartnerReader } from "@/components/reader/PartnerReader";
import { fetchPartnerBook } from "@/lib/partner-book";

/**
 * In-site reading of a partner story: content is fetched live from the
 * partner (my1story.top, with the owner's permission) at request time and
 * cached briefly — nothing is copied or stored here. No static params, so
 * the build never needs the network.
 */
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const book = await fetchPartnerBook(slug);
  return {
    title: book ? `${book.title} · סיפורי דוד` : "סיפורי דוד",
  };
}

export default async function PartnerStoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const book = await fetchPartnerBook(slug);
  if (!book) return <PartnerLoadError slug={slug} />;
  return <PartnerReader book={book} />;
}
