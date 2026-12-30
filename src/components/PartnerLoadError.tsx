"use client";

import Link from "next/link";
import { useUiLang } from "@/lib/i18n/UiLang";
import { isRtl } from "@/lib/types";

/** Graceful state when a partner story cannot be loaded from the source. */
export function PartnerLoadError({ slug }: { slug: string }) {
  const { uiLang, t } = useUiLang();
  return (
    <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-amber-100 sm:p-8">
      <p className="text-stone-700">{t.partnerLoadError}</p>
      <div className="flex flex-wrap gap-2">
        <a
          href={`https://my1story.top/book/${slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600"
        >
          {t.sourceRead}
        </a>
        <Link
          href="/#library"
          className="rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-900 transition hover:bg-amber-200"
        >
          {isRtl(uiLang) ? "→" : "←"} {t.backToLibrary}
        </Link>
      </div>
    </div>
  );
}
