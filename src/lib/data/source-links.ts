import type { Lang } from "@/lib/types";

/**
 * Stories that live on the original site (mystory / my1story.top) and are
 * read THERE. This is a partnership with the site's owner, דב בר
 * (2026-12-30: "המטרה היא ליצור שיתוף פעולה"): we display his stories
 * with credit and send readers to his site. Per the project owner's
 * decision ("לא לעשות קופי" — no copying), we keep no copy of these
 * stories in the repo: no original summaries or text. Cover art is
 * hotlinked live from the source (runtime cache only, owner's API
 * permission), with our own placeholder art as fallback, plus our own
 * one-line description and the creator credit.
 *
 * To add another source story, append an entry here — the home page
 * renders the whole list.
 */
export interface SourceLink {
  id: string;
  /** Canonical page on the original site. */
  url: string;
  /** Cover media path at the source, hotlinked live (never copied). */
  coverPath?: string;
  /** Our own placeholder art fallback: a big emoji on a gradient. */
  emoji: string;
  gradient: string;
  /** Book title; Hebrew is the original, other languages our translation. */
  titles: Record<Lang, string>;
  /** Our own one-line description (not the original summary). */
  descriptions: Record<Lang, string>;
  /**
   * Ranking metadata for the partner catalog (newest first, then by
   * reader preference — age, time, topics). Filled from the source
   * catalog as entries are added; all optional so a bare link still
   * works. Dates are ISO strings from the source when known.
   */
  publishedAt?: string;
  updatedAt?: string;
  /** e.g. "0-2", "3-5", "6-10" (source age range). */
  ageGroup?: string;
  extraAgeGroups?: string[];
  minutes?: number;
  categories?: string[];
  collections?: string[];
  themes?: string[];
}

export const SOURCE_LINKS: SourceLink[] = [
  {
    id: "grandma-ruths-map",
    url: "https://my1story.top/book/grandma-ruths-map",
    coverPath: "books/seed-map/cover.svg",
    emoji: "🗺️",
    gradient: "from-amber-200 to-orange-100",
    titles: {
      he: "המפה של סבתא רות",
      en: "Grandma Ruth's Map",
      es: "El mapa de la abuela Rut",
      fr: "La carte de mamie Ruth",
    },
    descriptions: {
      he: "הרפתקה עם מפה ישנה של סבתא רות.",
      en: "An adventure with Grandma Ruth's old map.",
      es: "Una aventura con el mapa viejo de la abuela Rut.",
      fr: "Une aventure avec la vieille carte de mamie Ruth.",
    },
    ageGroup: "6-10",
    extraAgeGroups: ["3-5"],
    minutes: 9,
    categories: ["adventures", "friendship", "values"],
    themes: ["map", "city", "grandmother"],
  },
  {
    id: "who-hides-in-the-garden",
    url: "https://my1story.top/book/who-hides-in-the-garden",
    coverPath: "books/seed-garden/cover.svg",
    emoji: "🌻",
    gradient: "from-emerald-200 to-lime-100",
    titles: {
      he: "מי מתחבא בגינה?",
      en: "Who Is Hiding in the Garden?",
      es: "¿Quién se esconde en el jardín?",
      fr: "Qui se cache dans le jardin ?",
    },
    descriptions: {
      he: "משחק מחבואים עליז בגינה, עם חברים קטנים.",
      en: "A cheerful game of hide-and-seek in the garden, with little friends.",
      es: "Un alegre juego del escondite en el jardín, con pequeños amigos.",
      fr: "Un joyeux jeu de cache-cache dans le jardin, avec de petits amis.",
    },
    ageGroup: "0-2",
    extraAgeGroups: ["3-5"],
    minutes: 2,
    categories: ["animals", "nature"],
    themes: ["garden", "hide-and-seek", "animals"],
  },
];
