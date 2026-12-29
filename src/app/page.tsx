import Link from "next/link";
import { StoryCard } from "@/components/StoryCard";
import { langQuery, parseLang } from "@/lib/lang-params";
import { getRepo, type StoryFilter } from "@/lib/repo";
import {
  AGE_GROUPS,
  AGE_GROUP_LABELS,
  LANGS,
  LANG_LABELS,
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

const TIME_BUCKETS = [5, 10, 15, 20] as const;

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
  const stories = repo.list(filter);
  const featured = repo.featured();
  const base = langQuery(native, target);

  const selectClass =
    "rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-medium text-stone-800";
  const chipClass =
    "rounded-full bg-white px-3 py-1.5 text-sm font-medium text-amber-900 ring-1 ring-amber-200 transition hover:bg-amber-100";

  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-gradient-to-l from-amber-100 to-orange-50 p-8 text-center ring-1 ring-amber-200">
        <p className="text-lg text-amber-800">שלום וברוכים הבאים 👋</p>
        <h1 className="mt-2 text-4xl font-extrabold text-stone-800">
          סיפורי דוד
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-lg text-stone-600">
          לומדים אנגלית, ספרדית, צרפתית ועברית דרך סיפורים — קוראים, שומעים,
          לוחצים על מילה ומגלים את התרגום. לילדים ולמבוגרים, לפי רמה.
        </p>
      </section>

      <form
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-amber-100"
      >
        <label className="flex flex-col gap-1 text-sm font-semibold">
          שפת האם שלי
          <select name="native" defaultValue={native} className={selectClass}>
            {LANGS.map((lang) => (
              <option key={lang} value={lang}>
                {LANG_LABELS[lang]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          אני לומד
          <select name="target" defaultValue={target} className={selectClass}>
            {LANGS.map((lang) => (
              <option key={lang} value={lang}>
                {LANG_LABELS[lang]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          רמה
          <select name="level" defaultValue={level ?? ""} className={selectClass}>
            <option value="">כל הרמות</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          קהל
          <select
            name="audience"
            defaultValue={audience ?? ""}
            className={selectClass}
          >
            <option value="">כולם</option>
            <option value="kids">ילדים</option>
            <option value="adults">מבוגרים</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          גיל
          <select
            name="ageGroup"
            defaultValue={ageGroup ?? ""}
            className={selectClass}
          >
            <option value="">כל הגילים</option>
            {AGE_GROUPS.map((group) => (
              <option key={group} value={group}>
                {AGE_GROUP_LABELS[group]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          זמן קריאה
          <select
            name="maxMinutes"
            defaultValue={maxMinutes ?? ""}
            className={selectClass}
          >
            <option value="">כמה שיש</option>
            {TIME_BUCKETS.map((minutes) => (
              <option key={minutes} value={minutes}>
                עד {minutes} דקות
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-xl bg-amber-500 px-5 py-2 font-semibold text-white transition hover:bg-amber-600"
        >
          חפש סיפורים
        </button>
        <Link
          href={`/?${base}`}
          className="px-2 py-2 text-sm font-medium text-amber-700 hover:underline"
        >
          נקה סינון
        </Link>
      </form>

      {featured && (
        <section aria-label="סיפור השבוע">
          <h2 className="mb-3 text-2xl font-bold">⭐ סיפור השבוע</h2>
          <StoryCard story={featured} native={native} target={target} />
        </section>
      )}

      <section aria-label="לפי גיל">
        <h2 className="mb-3 text-2xl font-bold">לפי גיל</h2>
        <div className="flex flex-wrap gap-2">
          {AGE_GROUPS.map((group) => (
            <Link
              key={group}
              href={`/?${base}&ageGroup=${group}`}
              className={chipClass}
            >
              {AGE_GROUP_LABELS[group]}
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="לפי זמן">
        <h2 className="mb-3 text-2xl font-bold">כמה זמן יש לכם?</h2>
        <div className="flex flex-wrap gap-2">
          {TIME_BUCKETS.map((minutes) => (
            <Link
              key={minutes}
              href={`/?${base}&maxMinutes=${minutes}`}
              className={chipClass}
            >
              עד {minutes} דקות
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="נושאים וערכים">
        <h2 className="mb-3 text-2xl font-bold">נושאים, ועל מה נדבר אחרי הסיפור</h2>
        <div className="flex flex-wrap gap-2">
          {repo.topics().map((t) => (
            <Link
              key={t}
              href={`/?${base}&topic=${encodeURIComponent(t)}`}
              className={chipClass}
            >
              {t}
            </Link>
          ))}
          {repo.values().map((v) => (
            <Link
              key={v}
              href={`/?${base}&value=${encodeURIComponent(v)}`}
              className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-900 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
            >
              💬 {v}
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="הספרייה">
        <h2 className="mb-3 text-2xl font-bold">
          הספרייה{" "}
          <span className="text-base font-medium text-stone-500">
            ({stories.length} סיפורים)
          </span>
        </h2>
        {stories.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-stone-500 ring-1 ring-amber-100">
            לא נמצאו סיפורים בסינון הזה. נסו להרחיב את הרמה או את הזמן.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {stories.map((story) => (
              <StoryCard
                key={story.id}
                story={story}
                native={native}
                target={target}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
