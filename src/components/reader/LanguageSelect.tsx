"use client";

import type { ReactNode, SelectHTMLAttributes } from "react";

/**
 * Story-language selection: a native <select> dropdown, always
 * visible above the reader.
 *
 * Story-language switching used to hide inside the settings sheet
 * (competing with the interface-language and learning-language
 * selects there), so readers felt stuck in English. Per the user's
 * choice this stays a native selection — "שפת הסיפור" / "Story
 * language", native language names, mobile-native picker — but
 * dressed as part of the book rather than a web form (user:
 * "שהיה מתאים לספר", it should suit a book): warm paper surface,
 * a book-spine band on the start edge, a bookmark ribbon hanging
 * from the top, page-edge lines in the layered shadow, and a
 * serif label. The settings sheet mirrors the same state and
 * style; this is the primary control.
 */

/** Serif display stack for the book-plate label and language name. */
export const bookSerif =
  "[font-family:Georgia,'Times_New_Roman','Noto_Serif_Hebrew',serif]";

/**
 * Shared paper-plate styling for native selects (story language,
 * settings interface language) so every selection in the app
 * reads as the same book object.
 */
export function bookSelectClassName(accent: "amber" | "teal" = "amber") {
  return `min-h-11 cursor-pointer appearance-none rounded-lg py-2 ps-4 pe-11 text-base font-bold shadow-inner ring-1 ring-inset transition focus:outline-none focus:ring-2 ${bookSerif} ${
    accent === "teal"
      ? "bg-teal-50 text-teal-950 ring-teal-300/70 hover:bg-teal-100/80 focus:ring-teal-500"
      : "bg-amber-50 text-amber-950 ring-amber-300/70 hover:bg-amber-100/80 focus:ring-amber-500"
  }`;
}

/** Native select on a paper plate, with a small round chevron. */
export function BookSelect({
  accent = "amber",
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  accent?: "amber" | "teal";
}) {
  return (
    <span className="relative shrink-0">
      <select
        {...props}
        className={`${bookSelectClassName(accent)} ${className}`}
      >
        {children}
      </select>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute end-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[11px] shadow-sm ring-1 ${
          accent === "teal"
            ? "bg-white/90 text-teal-700 ring-teal-200"
            : "bg-white/90 text-amber-700 ring-amber-200"
        }`}
      >
        ▾
      </span>
    </span>
  );
}

export function LanguageSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  accent = "amber",
  trailing,
  fill = false,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accent?: "amber" | "teal";
  /** Extra control (e.g. the mixed-mode chip) sharing the book bar. */
  trailing?: ReactNode;
  /** Stretch to the container width (settings rows, mixed pair). */
  fill?: boolean;
}) {
  const teal = accent === "teal";
  return (
    <div className={`flex ${fill ? "" : "justify-center"}`}>
      {/* Outer wrapper stays unclipped so the bookmark ribbon can
          hang over the bar's top edge. */}
      <div className={`relative ${fill ? "w-full" : "max-w-full"}`}>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-1 end-7 z-10 h-6 w-3.5 shadow-sm [clip-path:polygon(0_0,100%_0,100%_100%,50%_76%,0_100%)] ${
            teal ? "bg-teal-700" : "bg-red-700"
          }`}
        />
        <div
          className={`relative flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 overflow-hidden rounded-2xl bg-gradient-to-b from-[#fffdf5] to-amber-50 py-2 pe-2.5 ps-5 ring-1 ${
            teal ? "ring-teal-200" : "ring-amber-200"
          } shadow-[0_1px_0_#fef3c7,0_2px_0_#fffbeb,0_3px_0_#fde68a,0_8px_16px_-6px_rgba(120,53,15,0.25)]`}
        >
          {/* Book spine band on the start edge. */}
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 start-0 w-2 bg-gradient-to-b ${
              teal
                ? "from-teal-600 via-teal-700 to-teal-800"
                : "from-amber-500 via-amber-600 to-amber-700"
            }`}
          />
          <span
            aria-hidden="true"
            className="absolute inset-y-0 start-2 w-px bg-amber-900/15"
          />
          <label
            className={`flex items-center gap-2.5 ${
              fill ? "min-w-0 flex-1 justify-between" : ""
            }`}
          >
            <span
              className={`text-[15px] font-bold whitespace-nowrap text-stone-700 ${bookSerif}`}
            >
              📖 {label}
            </span>
            <BookSelect
              accent={accent}
              aria-label={label}
              value={value}
              onChange={(event) => onChange(event.target.value as T)}
            >
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </BookSelect>
          </label>
          {trailing}
        </div>
      </div>
    </div>
  );
}
