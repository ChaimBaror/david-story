import Link from "next/link";
import { notFound } from "next/navigation";
import { Reader } from "@/components/reader/Reader";
import { langQuery, parseLang } from "@/lib/lang-params";
import { getRepo } from "@/lib/repo";
import {
  AGE_GROUP_LABELS,
  LANG_LABELS,
  SPEECH_LANG,
  isRtl,
} from "@/lib/types";

export function generateStaticParams(): { slug: string }[] {
  return getRepo()
    .list()
    .map((story) => ({ slug: story.slug }));
}

export default async function StoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const native = parseLang(query.native, "he");
  const target = parseLang(query.target, "en");

  const story = getRepo().getBySlug(slug);
  if (!story) notFound();

  const { credits } = story;

  return (
    <div className="space-y-8">
      <Link
        href={`/?${langQuery(native, target)}`}
        className="text-sm font-medium text-amber-700 hover:underline"
      >
        → חזרה לספרייה
      </Link>

      <header className="space-y-2">
        <h1
          dir={isRtl(target) ? "rtl" : "ltr"}
          lang={SPEECH_LANG[target]}
          className="text-4xl font-extrabold text-stone-800"
        >
          {story.titles[target]}
        </h1>
        {native !== target && (
          <p
            dir={isRtl(native) ? "rtl" : "ltr"}
            lang={SPEECH_LANG[native]}
            className="text-lg text-stone-500"
          >
            {story.titles[native]}
          </p>
        )}
        <p className="text-sm text-stone-500">
          לומדים {LANG_LABELS[target]} · רמה {story.level} ·{" "}
          {AGE_GROUP_LABELS[story.ageGroup]} · ⏱ {story.minutes} דקות
          {story.values.length > 0 &&
            ` · 💬 ${story.values.join(" · ")}`}
        </p>
        <p className="text-sm text-stone-500">
          לחצו על מילה מסומנת כדי לראות תרגום, ועל ״האזנה״ כדי לשמוע את
          המשפט.
        </p>
      </header>

      <Reader story={story} native={native} target={target} />

      {(credits.author || credits.source) && (
        <footer className="rounded-2xl bg-white p-4 text-sm text-stone-500 ring-1 ring-amber-100">
          {credits.author && <p>מאת: {credits.author}</p>}
          {credits.illustrator && <p>איורים: {credits.illustrator}</p>}
          {credits.translator && <p>תרגום: {credits.translator}</p>}
          {credits.source && <p>מקור: {credits.source}</p>}
          {credits.license && <p>{credits.license}</p>}
        </footer>
      )}
    </div>
  );
}
