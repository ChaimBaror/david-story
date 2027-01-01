import { NextResponse } from "next/server";
import { partnerMediaUrl } from "@/lib/partner-book";
import { FALLBACK_PARTNER_BOOKS } from "@/lib/partner-catalog";
import type { PartnerBook } from "@/lib/partner-ranking";

/**
 * Partner catalog proxy: server-side fetch from the partner's public API
 * (my1story.top, used with the owner's permission), cleaned to metadata
 * only — no story text, no summaries. Cover illustrations are hotlinked
 * from the partner (runtime image cache only, no files copied here).
 *
 * Politeness: identified User-Agent, no cookies/auth, sequential page
 * requests, Next data-cache revalidation every 6 hours, and a static
 * fallback catalog if the API is unreachable.
 */

const API = "https://my1story.top/api/library?scope=books&sort=new";
const USER_AGENT = "SipureiDod partner display (+https://david-story.vercel.app)";
const REVALIDATE_SECONDS = 6 * 60 * 60;
const MAX_PAGES = 14;

interface ApiBook {
  slug?: unknown;
  title?: unknown;
  author?: unknown;
  illustrator?: unknown;
  ageGroup?: unknown;
  extraAgeGroups?: unknown;
  readingMinutes?: unknown;
  categories?: unknown;
  themes?: unknown;
  publishedAt?: unknown;
  coverImage?: unknown;
  viewCount?: unknown;
  hasAudio?: unknown;
  language?: unknown;
  tags?: unknown;
  translation?: unknown;
  extraTranslations?: unknown;
  credits?: unknown;
  originalLanguage?: unknown;
}

function translationLanguages(raw: ApiBook): string[] {
  const langs: string[] = [];
  const one = raw.translation as { language?: unknown } | undefined;
  if (one && typeof one.language === "string") langs.push(one.language);
  if (Array.isArray(raw.extraTranslations)) {
    for (const t of raw.extraTranslations as { language?: unknown }[]) {
      if (t && typeof t.language === "string") langs.push(t.language);
    }
  }
  return [...new Set(langs)];
}

function titleTranslations(raw: ApiBook): Record<string, string> {
  const titles: Record<string, string> = {};
  const add = (t: unknown) => {
    const entry = t as { language?: unknown; title?: unknown } | undefined;
    if (entry && typeof entry.language === "string" && typeof entry.title === "string" && entry.title.trim()) {
      titles[entry.language] = entry.title.trim();
    }
  };
  add(raw.translation);
  if (Array.isArray(raw.extraTranslations)) raw.extraTranslations.forEach(add);
  return titles;
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function strList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string")
    : [];
}

function toPartnerBook(raw: ApiBook, isNew: boolean): PartnerBook | null {
  const slug = str(raw.slug);
  const title = str(raw.title);
  if (!slug || !title || !/^[a-z0-9-]+$/.test(slug)) return null;
  return {
    slug,
    title,
    url: `https://my1story.top/book/${slug}`,
    author: str(raw.author),
    illustrator: str(raw.illustrator),
    ages: [str(raw.ageGroup), ...strList(raw.extraAgeGroups)].filter(
      (a): a is string => Boolean(a),
    ),
    minutes:
      typeof raw.readingMinutes === "number" ? raw.readingMinutes : undefined,
    categories: strList(raw.categories),
    themes: strList(raw.themes),
    collections: [],
    publishedAt: str(raw.publishedAt),
    isNew,
    coverUrl: partnerMediaUrl(raw.coverImage),
    viewCount: typeof raw.viewCount === "number" ? raw.viewCount : undefined,
    hasAudio: raw.hasAudio === true,
    language: str(raw.language),
    translationLanguages: translationLanguages(raw),
    titleTranslations: titleTranslations(raw),
    originalTitle:
      str(raw.originalLanguage) === "ar"
        ? undefined
        : str((raw.credits as { originalTitle?: unknown } | undefined)?.originalTitle),
    tags: strList(raw.tags),
  };
}

async function fetchPage(page: number): Promise<{
  books: PartnerBook[];
  pages: number;
}> {
  const res = await fetch(`${API}&page=${page}`, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`partner API ${res.status}`);
  const data = (await res.json()) as {
    items?: { book: ApiBook; isNew?: boolean }[];
    pages?: number;
  };
  const books = (data.items ?? [])
    .map((item) => toPartnerBook(item.book, item.isNew === true))
    .filter((b): b is PartnerBook => b !== null);
  return { books, pages: Math.min(data.pages ?? 1, MAX_PAGES) };
}

export async function GET() {
  try {
    const first = await fetchPage(1);
    const books = [...first.books];
    for (let page = 2; page <= first.pages; page++) {
      const next = await fetchPage(page);
      books.push(...next.books);
    }
    if (books.length === 0) throw new Error("partner API returned no books");
    return NextResponse.json(
      { books, source: "api", fetchedAt: new Date().toISOString() },
      {
        headers: {
          "Cache-Control": `public, max-age=3600, stale-while-revalidate=${REVALIDATE_SECONDS}`,
        },
      },
    );
  } catch {
    return NextResponse.json(
      { books: FALLBACK_PARTNER_BOOKS, source: "fallback" },
      { headers: { "Cache-Control": "public, max-age=300" } },
    );
  }
}
