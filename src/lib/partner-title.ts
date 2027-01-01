import type { PartnerBook } from "./partner-ranking";
import type { Lang } from "./types";

export interface PartnerDisplayTitle {
  primary: string;
  primaryLang: string;
  secondary?: string;
  secondaryLang?: string;
}

function titleIn(
  book: Pick<PartnerBook, "title" | "titleTranslations" | "originalTitle">,
  lang: string,
): string | undefined {
  if (lang === "he") return book.title;
  return (
    book.titleTranslations?.[lang] ??
    (lang === "en" ? book.originalTitle : undefined)
  );
}

/**
 * Display title for a partner book under Chaim's rule: only the
 * interface language plus the language being learned, no extra
 * languages. English interface learning French shows English (and
 * French when the API has it) — never the Hebrew original as a
 * secondary line. The Hebrew original appears only when neither
 * display language has a title, because a card must show some title.
 */
export function partnerDisplayTitle(
  book: Pick<PartnerBook, "title" | "titleTranslations" | "originalTitle">,
  uiLang: Lang,
  target: Lang = uiLang,
): PartnerDisplayTitle {
  const langs = uiLang === target ? [uiLang] : [uiLang, target];
  const available = langs
    .map((lang) => ({ lang, title: titleIn(book, lang) }))
    .filter(
      (entry): entry is { lang: Lang; title: string } =>
        entry.title !== undefined,
    );
  if (available.length === 0) {
    return { primary: book.title, primaryLang: "he" };
  }
  const [primary, secondary] = available;
  return {
    primary: primary.title,
    primaryLang: primary.lang,
    ...(secondary && secondary.title !== primary.title
      ? { secondary: secondary.title, secondaryLang: secondary.lang }
      : {}),
  };
}
