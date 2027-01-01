import { HomeClient } from "@/components/HomeClient";
import type { HomePrefs } from "@/components/useHomePrefs";
import { parseLang } from "@/lib/lang-params";
import { getContentProvider } from "@/lib/content";
import {
  AGE_GROUPS,
  LEVELS,
  type AgeGroup,
  type Audience,
  type Level,
} from "@/lib/types";

type SearchParams = Record<string, string | string[] | undefined>;

function one(params: SearchParams, key: string): string | undefined {
  const value = params[key];
  return typeof value === "string" && value !== "" ? value : undefined;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  // URL params only seed the first visit / shared links; after that the
  // settings sheet (localStorage) is in charge of filtering.
  const level = one(params, "level");
  const audience = one(params, "audience");
  const ageGroup = one(params, "ageGroup");
  const maxMinutes = one(params, "maxMinutes");
  // Only languages actually present in the link seed the visit;
  // otherwise the client opens by the browser's configured language.
  const initialPrefs: Partial<HomePrefs> = {
    ...(params.native ? { native: parseLang(params.native, "en") } : {}),
    ...(params.target ? { target: parseLang(params.target, "he") } : {}),
    level: (LEVELS as readonly string[]).includes(level ?? "")
      ? (level as Level)
      : undefined,
    audience: ["kids", "adults"].includes(audience ?? "")
      ? (audience as Audience)
      : undefined,
    ageGroup: (AGE_GROUPS as readonly string[]).includes(ageGroup ?? "")
      ? (ageGroup as AgeGroup)
      : undefined,
    maxMinutes: maxMinutes ? Number(maxMinutes) : undefined,
    topic: one(params, "topic"),
    value: one(params, "value"),
  };

  const provider = getContentProvider();
  const [stories, featured] = await Promise.all([
    provider.listStories(),
    provider.featured(),
  ]);
  return (
    <HomeClient
      stories={stories}
      featured={featured ?? undefined}
      initialPrefs={initialPrefs}
    />
  );
}
