import { HomeClient } from "@/components/HomeClient";
import { parseLang } from "@/lib/lang-params";
import { getRepo, type StoryFilter } from "@/lib/repo";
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
  const native = parseLang(params.native, "he");
  const target = parseLang(params.target, "en");

  const level = one(params, "level");
  const audience = one(params, "audience");
  const ageGroup = one(params, "ageGroup");
  const maxMinutes = one(params, "maxMinutes");
  const topic = one(params, "topic");
  const value = one(params, "value");

  const filter: StoryFilter = {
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
    topic,
    value,
  };

  const repo = getRepo();

  return (
    <HomeClient
      stories={repo.list(filter)}
      featured={repo.featured()}
      topics={repo.topics()}
      values={repo.values()}
      native={native}
      target={target}
      level={level}
      audience={audience}
      ageGroup={ageGroup}
      maxMinutes={maxMinutes}
    />
  );
}
