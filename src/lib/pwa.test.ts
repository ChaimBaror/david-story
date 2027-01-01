import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { cacheStrategyFor, detectInstallBrowser, isIosDevice, isStandaloneDisplay } from "@/lib/pwa";

const ORIGIN = "https://david-story.vercel.app";
const url = (path: string) => new URL(path, ORIGIN);

describe("manifest", () => {
  it("is installable: standalone, start_url, 192+512 icons", () => {
    const m = manifest();
    expect(m.display).toBe("standalone");
    expect(m.start_url).toBe("/");
    expect(m.name).toBeTruthy();
    const sizes = (m.icons ?? []).map((i) => i.sizes);
    expect(sizes).toContain("192x192");
    expect(sizes).toContain("512x512");
  });
});

describe("cacheStrategyFor", () => {
  it("never caches api/admin or cross-origin", () => {
    expect(cacheStrategyFor(url("/api/partner-books"), "cors", ORIGIN)).toBe("network-only");
    expect(cacheStrategyFor(url("/admin"), "navigate", ORIGIN)).toBe("network-only");
    expect(
      cacheStrategyFor(new URL("https://my1story.top/x.svg"), "no-cors", ORIGIN),
    ).toBe("network-only");
  });
  it("navigations are network-first so new stories show immediately", () => {
    expect(cacheStrategyFor(url("/"), "navigate", ORIGIN)).toBe("network-first");
    expect(cacheStrategyFor(url("/story/x"), "navigate", ORIGIN)).toBe("network-first");
  });
  it("hashed assets cache-first, media stale-while-revalidate", () => {
    expect(cacheStrategyFor(url("/_next/static/chunk.js"), "script", ORIGIN)).toBe("cache-first");
    expect(cacheStrategyFor(url("/icons/512"), "image", ORIGIN)).toBe("cache-first");
    expect(cacheStrategyFor(url("/stories/x/cover.svg"), "image", ORIGIN)).toBe(
      "stale-while-revalidate",
    );
    expect(cacheStrategyFor(url("/stories/x/audio/he/page-01.mp3.b64"), "fetch", ORIGIN)).toBe(
      "stale-while-revalidate",
    );
  });
});

describe("device detection", () => {
  it("detects iPhone and touch iPad, not desktop", () => {
    expect(isIosDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)")).toBe(true);
    expect(isIosDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X)", 5)).toBe(true);
    expect(isIosDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X)", 0)).toBe(false);
    expect(isIosDevice("Mozilla/5.0 (Linux; Android 14)")).toBe(false);
  });
  it("detects browser for manual install steps", () => {
    expect(detectInstallBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)")).toBe("ios");
    expect(detectInstallBrowser("Mozilla/5.0 (Android 14; Mobile; rv:128.0) Gecko/128.0 Firefox/128.0")).toBe("firefox");
    expect(detectInstallBrowser("Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36")).toBe("chrome");
    expect(detectInstallBrowser("Mozilla/5.0 (X11; Linux x86_64) Safari/605.1")).toBe("other");
  });
  it("standalone via display-mode or iOS navigator flag", () => {
    expect(isStandaloneDisplay(true, undefined)).toBe(true);
    expect(isStandaloneDisplay(false, true)).toBe(true);
    expect(isStandaloneDisplay(false, false)).toBe(false);
  });
});

describe("service worker file", () => {
  const sw = readFileSync(new URL("../../public/sw.js", import.meta.url), "utf8");
  it("precaches offline page and skips api/admin/cross-origin", () => {
    expect(sw).toContain('"/offline"');
    expect(sw).toContain('startsWith("/api/")');
    expect(sw).toContain('startsWith("/admin")');
    expect(sw).toContain("url.origin !== self.location.origin");
  });
});
