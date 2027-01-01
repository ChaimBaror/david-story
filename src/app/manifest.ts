import type { MetadataRoute } from "next";
import { DICT } from "@/lib/i18n/dict";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: DICT.en.siteName,
    short_name: "David Stories",
    description: DICT.en.metaDescription,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fffbeb",
    theme_color: "#fffbeb",
    lang: "en",
    dir: "ltr",
    categories: ["education", "books", "kids"],
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
