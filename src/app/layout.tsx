import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { MobileNav, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { SettingsProvider } from "@/components/Settings";
import { DICT } from "@/lib/i18n/dict";
import { UiLangProvider } from "@/lib/i18n/UiLang";
import "./globals.css";

// Static metadata stays Hebrew (the default interface language); the
// provider updates document.title/lang/dir once the UI language is known.
export const metadata: Metadata = {
  metadataBase: new URL("https://david-story.vercel.app"),
  title: `${DICT.he.siteName} — ${DICT.he.tagline}`,
  description: DICT.he.metaDescription,
  // Link previews (WhatsApp, Telegram, Facebook…): without these a
  // shared link shows as a bare URL with no title card.
  openGraph: {
    title: `${DICT.he.siteName} — ${DICT.he.tagline}`,
    description: DICT.he.metaDescription,
    url: "https://david-story.vercel.app",
    siteName: DICT.he.siteName,
    locale: "he_IL",
    type: "website",
    images: [
      {
        url: "/stories/whats-your-name/cover.svg",
        width: 1152,
        height: 768,
        alt: DICT.he.siteName,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${DICT.he.siteName} — ${DICT.he.tagline}`,
    description: DICT.he.metaDescription,
    images: ["/stories/whats-your-name/cover.svg"],
  },
};

// Edge-to-edge so the bottom navbar sits flush with the screen bottom;
// theme color matches the page background so browser-chrome transitions
// while scrolling don't flash a white strip.
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#fffbeb",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className="min-h-dvh bg-amber-50 text-stone-800 antialiased">
        <UiLangProvider>
          <SettingsProvider>
            <SiteHeader />
            {/* Bottom padding keeps content clear of the mobile navbar. */}
            <main className="mx-auto max-w-5xl px-4 pt-8 pb-24 md:pb-8">
              {children}
            </main>
            <SiteFooter />
            <MobileNav />
          </SettingsProvider>
        </UiLangProvider>
      </body>
    </html>
  );
}
