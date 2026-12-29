import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "סיפורי דוד — לומדים שפות דרך סיפורים",
  description:
    "סיפורים באנגלית, ספרדית, צרפתית ועברית, מיושרים משפט־משפט, לילדים ולמבוגרים לפי רמה.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className="min-h-screen bg-amber-50 text-stone-800 antialiased">
        <header className="border-b border-amber-100 bg-white/80">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-xl font-extrabold text-amber-800">
              📚 סיפורי דוד
            </Link>
            <span className="text-sm text-stone-500">
              לומדים שפות דרך סיפורים
            </span>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <footer className="border-t border-amber-100 py-6 text-center text-sm text-stone-500">
          סיפורי דוד · English · Español · Français · עברית
        </footer>
      </body>
    </html>
  );
}
