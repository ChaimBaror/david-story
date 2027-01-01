import type { PartnerBook } from "./partner-ranking";

/**
 * Display title for a partner book in the interface language.
 * Partner titles are Hebrew at the source; when the API provides a
 * translated title (or an English original title for imported books)
 * and the interface is not Hebrew, that becomes the primary title and
 * the Hebrew original stays as a secondary line.
 */
export function partnerDisplayTitle(
  book: Pick<PartnerBook, "title" | "titleTranslations" | "originalTitle">,
  uiLang: string,
): { primary: string; secondary?: string; primaryLang: string } {
  if (uiLang !== "he") {
    const translated =
      book.titleTranslations?.[uiLang] ??
      (uiLang === "en" ? book.originalTitle : undefined);
    if (translated && translated !== book.title) {
      return { primary: translated, secondary: book.title, primaryLang: uiLang };
    }
  }
  return { primary: book.title, primaryLang: "he" };
}
