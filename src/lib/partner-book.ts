/**
 * In-site reading of partner stories (my1story.top, used with the owner's
 * permission — the same API).
 *
 * NO COPYING: nothing is stored in this repo or our storage. Book content
 * is fetched live from the partner at request time (short respectful
 * cache), rendered in our reader, and illustrations/narration are hotlinked
 * from the partner's media host. Credits and a link to the original book
 * page are always shown.
 *
 * Route choice (investigated in the partner code + live):
 * - GET /api/library gives metadata only (incl. the book `id`).
 * - GET /api/listen/<id> returns the full public book for narrated books:
 *   pages with text + textNikud, illustration and narration media paths,
 *   word timings, credits, cover. No auth for published books.
 * - Books without narration answer 404 there, so we fall back to the
 *   Markdown version of the book page (Accept: text/markdown): page text
 *   (nikud as published), credits and discussion questions, but no
 *   illustration/audio URLs — cover comes from the catalog metadata.
 * - /api/narration and /api/playlist need a signed-in editor/user: unused.
 */

export const PARTNER_ORIGIN = "https://my1story.top";
const USER_AGENT = "SipureiDod partner reader (+https://david-story.vercel.app)";
const CATALOG_REVALIDATE_SECONDS = 6 * 60 * 60;
const BOOK_REVALIDATE_SECONDS = 60 * 60;
const MAX_CATALOG_PAGES = 14;

export interface PartnerWordTiming {
  word: string;
  start: number;
  end: number;
}

export interface PartnerPage {
  text: string;
  textNikud?: string;
  imageUrl?: string;
  imageAlt?: string;
  audioUrl?: string;
  wordTimings?: PartnerWordTiming[];
}

export interface PartnerBookContent {
  slug: string;
  title: string;
  author?: string;
  illustrator?: string;
  translator?: string;
  attribution?: string;
  license?: string;
  coverUrl?: string;
  ages: string[];
  minutes?: number;
  categories: string[];
  themes: string[];
  questions: string[];
  pages: PartnerPage[];
  /** Original book page on the partner site. */
  sourceUrl: string;
  hasAudio: boolean;
  /** How the content was obtained: full API book, or Markdown fallback. */
  via: "api" | "markdown";
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function strList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string" && v.trim() !== "")
    : [];
}

const MEDIA_SEGMENT = /^[A-Za-z0-9_-][A-Za-z0-9._-]*$/;

/** Absolute partner media URL for a media path, or undefined if unsafe. */
export function partnerMediaUrl(path: unknown): string | undefined {
  const value = str(path);
  if (!value) return undefined;
  if (/^https:\/\//.test(value)) {
    try {
      const url = new URL(value);
      return url.origin === PARTNER_ORIGIN ? url.toString() : undefined;
    } catch {
      return undefined;
    }
  }
  // Normalize: tolerate a leading slash and an existing media/ prefix so
  // we never build /media/media/... or reject "/books/..." paths.
  const segments = value
    .replace(/^\/+/, "")
    .split("/")
    .filter((s, i) => !(i === 0 && s === "media"));
  if (
    segments.length === 0 ||
    segments.some((s) => !MEDIA_SEGMENT.test(s) || s.includes(".."))
  ) {
    return undefined;
  }
  return `${PARTNER_ORIGIN}/media/${segments.map(encodeURIComponent).join("/")}`;
}

function parseWordTimings(value: unknown): PartnerWordTiming[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const timings = value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const { word, start, end } = entry as Record<string, unknown>;
    return typeof word === "string" &&
      typeof start === "number" &&
      typeof end === "number" &&
      end >= start
      ? [{ word, start, end }]
      : [];
  });
  return timings.length > 0 ? timings : undefined;
}

/**
 * Estimated word timings for a page whose source timings are missing or
 * do not match the displayed text (many partner books ship an empty
 * wordTimings array). Word starts are distributed over the audio
 * duration by word length with punctuation pauses — the same estimate
 * our own narration uses — so highlighting still works.
 */
export function estimateWordTimings(
  text: string,
  durationSeconds: number,
): PartnerWordTiming[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0 || !(durationSeconds > 0)) return [];
  const weights = words.map(
    (w) =>
      w.replace(/[^\p{L}\p{N}]/gu, "").length +
      2 +
      (/[.!?؟،,;:]$/.test(w) ? 2 : 0),
  );
  const sum = weights.reduce((a, b) => a + b, 0);
  const start0 = Math.min(0.12, durationSeconds * 0.05);
  const usable = Math.max(durationSeconds - start0 - 0.1, durationSeconds * 0.8);
  let acc = 0;
  return words.map((word, i) => {
    const start = start0 + (acc / sum) * usable;
    acc += weights[i];
    const end = start0 + (acc / sum) * usable;
    return { word, start, end };
  });
}

/**
 * Timings to highlight with: the source's when they align word-for-word
 * with the displayed text, otherwise an estimate from the duration.
 */
export function resolveWordTimings(
  text: string,
  timings: PartnerWordTiming[] | undefined,
  durationSeconds: number,
): PartnerWordTiming[] {
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  if (timings && timings.length === wordCount) return timings;
  return estimateWordTimings(text, durationSeconds);
}

interface RawCredits {
  translator?: unknown;
  attributionLine?: unknown;
}

/** Parse the /api/listen/<id> public-book JSON into reader content. */
export function parsePartnerBookJson(
  raw: unknown,
  slug: string,
): PartnerBookContent | null {
  if (!raw || typeof raw !== "object") return null;
  const book = raw as Record<string, unknown>;
  const title = str(book.title);
  if (!title || !Array.isArray(book.pages)) return null;

  const pages: PartnerPage[] = book.pages
    .filter(
      (page): page is Record<string, unknown> =>
        Boolean(page) && typeof page === "object",
    )
    .sort(
      (a, b) =>
        (typeof a.index === "number" ? a.index : 0) -
        (typeof b.index === "number" ? b.index : 0),
    )
    .flatMap((page) => {
      const text = str(page.text);
      if (!text) return [];
      return [
        {
          text,
          textNikud: str(page.textNikud),
          imageUrl: partnerMediaUrl(page.image),
          imageAlt: str(page.imageAlt),
          audioUrl: partnerMediaUrl(page.audio),
          wordTimings: parseWordTimings(page.wordTimings),
        },
      ];
    });
  if (pages.length === 0) return null;

  const credits = (book.credits ?? {}) as RawCredits;
  return {
    slug,
    title,
    author: str(book.author),
    illustrator: str(book.illustrator),
    translator: str(credits.translator),
    attribution: str(credits.attributionLine),
    license: str(book.license),
    coverUrl: partnerMediaUrl(book.coverImage),
    ages: [str(book.ageGroup), ...strList(book.extraAgeGroups)].filter(
      (a): a is string => Boolean(a),
    ),
    minutes:
      typeof book.readingMinutes === "number" ? book.readingMinutes : undefined,
    categories: strList(book.categories),
    themes: strList(book.themes),
    questions: strList(book.discussionQuestions),
    pages,
    sourceUrl: `${PARTNER_ORIGIN}/book/${slug}`,
    hasAudio: pages.some((page) => page.audioUrl),
    via: "api",
  };
}

/**
 * Parse the Markdown version of a partner book page (fallback for books
 * without narration). Format: `# title`, `> summary`, `- label: value`
 * facts, `## הסיפור` with `### עמוד N` sections, `## שאלות לשיחה`,
 * `## קרדיטים ורישיון`. Page text only — no media URLs in this version.
 */
export function parsePartnerBookMarkdown(
  markdown: string,
  slug: string,
  coverUrl?: string,
): PartnerBookContent | null {
  const lines = markdown.split(/\r?\n/);
  let title: string | undefined;
  const facts = new Map<string, string>();
  const pages: PartnerPage[] = [];
  const questions: string[] = [];
  const creditLines: string[] = [];
  let section: "facts" | "story" | "questions" | "credits" | "other" = "facts";
  let pageLines: string[] = [];

  const flushPage = () => {
    const text = pageLines.join("\n").trim();
    if (text) pages.push({ text });
    pageLines = [];
  };

  for (const line of lines) {
    if (line.startsWith("# ") && !title) {
      title = line.slice(2).trim();
      continue;
    }
    if (line.startsWith("## ")) {
      flushPage();
      const heading = line.slice(3).trim();
      section =
        heading === "הסיפור"
          ? "story"
          : heading === "שאלות לשיחה"
            ? "questions"
            : heading === "קרדיטים ורישיון"
              ? "credits"
              : "other";
      continue;
    }
    if (section === "story" && line.startsWith("### ")) {
      flushPage();
      continue;
    }
    if (section === "facts") {
      const match = line.match(/^- ([^:]+):\s*(.+)$/);
      if (match) facts.set(match[1].trim(), match[2].trim());
    } else if (section === "story") {
      pageLines.push(line);
    } else if (section === "questions") {
      const match = line.match(/^\d+\.\s*(.+)$/);
      if (match) questions.push(match[1].trim());
    } else if (section === "credits") {
      const match = line.match(/^- (.+)$/);
      if (match) creditLines.push(match[1].trim());
    }
  }
  flushPage();
  if (!title || pages.length === 0) return null;

  const minutesMatch = facts.get("זמן קריאה")?.match(/(\d+)/);
  return {
    slug,
    title,
    author: facts.get("כתיבה") ?? facts.get("מחבר"),
    illustrator: facts.get("איור") ?? facts.get("מאייר"),
    attribution: creditLines.join(" · ") || undefined,
    coverUrl,
    ages: [],
    minutes: minutesMatch ? Number(minutesMatch[1]) : undefined,
    categories: [],
    themes: [],
    questions,
    pages,
    sourceUrl: `${PARTNER_ORIGIN}/book/${slug}`,
    hasAudio: false,
    via: "markdown",
  };
}

interface CatalogEntry {
  id?: string;
  coverUrl?: string;
}

async function partnerFetch(
  url: string,
  accept: string,
  revalidate: number,
): Promise<Response> {
  return fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: accept },
    next: { revalidate },
    signal: AbortSignal.timeout(10_000),
  });
}

/**
 * Resolve a slug to the partner book id (+ cover) via the catalog API.
 * Same URLs/cache as /api/partner-books, so this reuses the 6h data cache;
 * newest-first order means recent books resolve on the first page.
 */
async function resolveCatalogEntry(slug: string): Promise<CatalogEntry> {
  for (let page = 1; page <= MAX_CATALOG_PAGES; page++) {
    const res = await partnerFetch(
      `${PARTNER_ORIGIN}/api/library?scope=books&sort=new&page=${page}`,
      "application/json",
      CATALOG_REVALIDATE_SECONDS,
    );
    if (!res.ok) return {};
    const data = (await res.json()) as {
      items?: { book?: Record<string, unknown> }[];
      pages?: number;
    };
    for (const item of data.items ?? []) {
      if (item.book?.slug === slug) {
        return {
          id: str(item.book.id),
          coverUrl: partnerMediaUrl(item.book.coverImage),
        };
      }
    }
    if (page >= Math.min(data.pages ?? 1, MAX_CATALOG_PAGES)) break;
  }
  return {};
}

/**
 * Fetch a partner book's content live from the source for in-site reading.
 * Returns null when the book cannot be loaded (caller shows a graceful
 * error with a link to the original).
 */
export async function fetchPartnerBook(
  slug: string,
): Promise<PartnerBookContent | null> {
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  try {
    const entry = await resolveCatalogEntry(slug);
    if (entry.id && /^[A-Za-z0-9_-]{1,120}$/.test(entry.id)) {
      const res = await partnerFetch(
        `${PARTNER_ORIGIN}/api/listen/${encodeURIComponent(entry.id)}`,
        "application/json",
        BOOK_REVALIDATE_SECONDS,
      );
      if (res.ok) {
        const parsed = parsePartnerBookJson(await res.json(), slug);
        if (parsed) return parsed;
      }
      // 404 = published but not narrated: fall through to Markdown.
    }
    const res = await partnerFetch(
      `${PARTNER_ORIGIN}/book/${slug}`,
      "text/markdown",
      BOOK_REVALIDATE_SECONDS,
    );
    if (!res.ok) return null;
    return parsePartnerBookMarkdown(await res.text(), slug, entry.coverUrl);
  } catch {
    return null;
  }
}
