"use client";

/**
 * Story-language selection: a native <select> dropdown, always
 * visible above the reader.
 *
 * Story-language switching used to hide inside the settings sheet
 * (competing with the interface-language and learning-language
 * selects there), so readers felt stuck in English. Per the user's
 * choice this is a compact, clearly labelled selection — "שפת
 * הסיפור" / "Story language", native language names — opening the
 * mobile-native picker, 48px tall for thumbs. The settings sheet
 * mirrors the same state; this is the primary control.
 */
export function LanguageSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  accent = "amber",
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accent?: "amber" | "teal";
}) {
  return (
    <label className="flex items-center justify-center gap-3">
      <span className="text-base font-bold whitespace-nowrap text-stone-700">
        📖 {label}
      </span>
      <span className="relative">
        <select
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className={`min-h-12 appearance-none rounded-full bg-white py-2 ps-5 pe-11 text-base font-semibold text-stone-800 ring-1 transition focus:outline-none ${
            accent === "teal"
              ? "ring-teal-300 focus:ring-2 focus:ring-teal-500"
              : "ring-amber-300 focus:ring-2 focus:ring-amber-500"
          }`}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-stone-500"
        >
          ▾
        </span>
      </span>
    </label>
  );
}
