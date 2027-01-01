import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { MobileNav, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { SettingsProvider } from "@/components/Settings";
import { PwaRegister } from "@/components/Pwa";
import { DICT } from "@/lib/i18n/dict";
import { UiLangProvider } from "@/lib/i18n/UiLang";
import "./globals.css";

// English-first: static metadata is English (the default interface
// language for a new visitor); the provider updates
// document.title/lang/dir once a stored manual choice is known.
// hreflang alternates point at the same page seeded per language.
export const metadata: Metadata = {
  metadataBase: new URL("https://david-story.vercel.app"),
  title: `${DICT.en.siteName} — ${DICT.en.tagline}`,
  description: DICT.en.metaDescription,
  alternates: {
    canonical: "/",
    languages: {
      en: "/?native=en&target=he",
      he: "/?native=he&target=en",
      es: "/?native=es&target=he",
      fr: "/?native=fr&target=he",
      "x-default": "/",
    },
  },
  // Link previews (WhatsApp, Telegram, Facebook…): without these a
  // shared link shows as a bare URL with no title card.
  openGraph: {
    title: `${DICT.en.siteName} — ${DICT.en.tagline}`,
    description: DICT.en.metaDescription,
    url: "https://david-story.vercel.app",
    siteName: DICT.en.siteName,
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/stories/whats-your-name/cover.svg",
        width: 1152,
        height: 768,
        alt: DICT.en.siteName,
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "David Stories",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/192", sizes: "192x192", type: "image/png" },
      { url: "/icons/512", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/180", sizes: "180x180", type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${DICT.en.siteName} — ${DICT.en.tagline}`,
    description: DICT.en.metaDescription,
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
    <html lang="en" dir="ltr">
      <body className="min-h-dvh bg-amber-50 text-stone-800 antialiased">
        <UiLangProvider>
          <SettingsProvider>
            <PwaRegister />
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
