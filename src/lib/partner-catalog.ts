import { SOURCE_LINKS } from "@/lib/data/source-links";
import { partnerMediaUrl } from "@/lib/partner-book";
import type { PartnerBook } from "@/lib/partner-ranking";

/**
 * Static fallback catalog for the partner section, used when the partner
 * API is unreachable so the section is never empty and never breaks the
 * site. Metadata only; the books are read on the partner site.
 */
export const FALLBACK_PARTNER_BOOKS: PartnerBook[] = SOURCE_LINKS.map((link) => ({
  slug: link.id,
  title: link.titles.he,
  url: link.url,
  author: "דב בר",
  illustrator: "דב בר",
  ages: [link.ageGroup, ...(link.extraAgeGroups ?? [])].filter(
    (a): a is string => Boolean(a),
  ),
  minutes: link.minutes,
  categories: link.categories ?? [],
  themes: link.themes ?? [],
  collections: link.collections ?? [],
  publishedAt: link.publishedAt,
  isNew: false,
  coverUrl: partnerMediaUrl(link.coverPath),
}));
