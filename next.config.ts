import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Partner illustrations (my1story.top, used with the owner's
    // permission): served through the image optimizer so they load
    // reliably and fast on mobile, with runtime cache only — no
    // illustration files are copied into this repo.
    remotePatterns: [
      { protocol: "https", hostname: "my1story.top", pathname: "/media/**" },
      // Story illustrations from the content repo (CONTENT_PROVIDER=github).
      {
        protocol: "https",
        hostname: "cdn.jsdelivr.net",
        pathname: "/gh/ChaimBaror/david-story-content@main/**",
      },
    ],
    // Content-repo covers/pages are SVG (with embedded webp art).
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    minimumCacheTTL: 60 * 60 * 24,
    // Some networks resolve my1story.top via a private-range proxy IP,
    // which the optimizer would otherwise reject. Safe here because
    // remotePatterns above pins fetching to that one host + /media/**.
    dangerouslyAllowLocalIP: true,
  },
};

export default nextConfig;

// Cloudflare bindings during `next dev` (no-op in production builds).
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
