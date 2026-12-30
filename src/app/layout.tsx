import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { DICT } from "@/lib/i18n/dict";
import { UiLangProvider } from "@/lib/i18n/UiLang";
import "./globals.css";

// Static metadata stays Hebrew (the default interface language); the
// provider updates document.title/lang/dir once the UI language is known.
export const metadata: Metadata = {
  title: `${DICT.he.siteName} — ${DICT.he.tagline}`,
  description: DICT.he.metaDescription,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className="min-h-screen bg-amber-50 text-stone-800 antialiased">
        <UiLangProvider>
          <SiteHeader />
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
          <SiteFooter />
        </UiLangProvider>
      </body>
    </html>
  );
}
