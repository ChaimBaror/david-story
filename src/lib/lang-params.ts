import { LANGS, type Lang } from "@/lib/types";

export function parseLang(
  value: string | string[] | undefined,
  fallback: Lang,
): Lang {
  return typeof value === "string" && (LANGS as readonly string[]).includes(value)
    ? (value as Lang)
    : fallback;
}

export function langQuery(native: Lang, target: Lang): string {
  return `native=${native}&target=${target}`;
}
