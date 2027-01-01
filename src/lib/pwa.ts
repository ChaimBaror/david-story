/** Pure PWA helpers (kept testable, no DOM access at import time). */

export function isIosDevice(userAgent: string, maxTouchPoints = 0): boolean {
  if (/iPad|iPhone|iPod/.test(userAgent)) return true;
  // iPadOS 13+ reports as Macintosh but has touch.
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}

export type InstallBrowser = "ios" | "firefox" | "chrome" | "other";

/** Which manual install instructions to show when no native prompt fired. */
export function detectInstallBrowser(userAgent: string, maxTouchPoints = 0): InstallBrowser {
  if (isIosDevice(userAgent, maxTouchPoints)) return "ios";
  if (/Firefox|FxiOS/i.test(userAgent)) return "firefox";
  if (/Chrome|Chromium|Edg|SamsungBrowser|OPR/i.test(userAgent)) return "chrome";
  return "other";
}

export function isStandaloneDisplay(
  displayModeStandalone: boolean,
  navigatorStandalone: boolean | undefined,
): boolean {
  return displayModeStandalone || navigatorStandalone === true;
}

/**
 * Careful caching policy, mirrored by public/sw.js:
 * - never cache API/admin (fresh data, private surfaces)
 * - navigations: network-first (new stories appear immediately)
 * - build assets & media: cache-first / stale-while-revalidate
 */
export type CacheStrategy =
  | "network-only"
  | "network-first"
  | "cache-first"
  | "stale-while-revalidate";

export function cacheStrategyFor(url: URL, mode: string, origin: string): CacheStrategy {
  if (url.origin !== origin) return "network-only";
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) {
    return "network-only";
  }
  if (mode === "navigate") return "network-first";
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    return "cache-first";
  }
  if (/\.(?:svg|png|jpg|jpeg|webp|mp3|b64|woff2?)$/i.test(url.pathname)) {
    return "stale-while-revalidate";
  }
  return "network-first";
}
