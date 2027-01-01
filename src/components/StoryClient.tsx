"use client";

import Link from "next/link";
import { ModerationGuard } from "@/components/ModerationGuard";
import { Reader } from "@/components/reader/Reader";
import { useStoryLang } from "@/components/useStoryLang";
import { useHomePrefs } from "@/components/useHomePrefs";
import { fill } from "@/lib/i18n/dict";
import { termLabel } from "@/lib/display-languages";
import { useUiLang } from "@/lib/i18n/UiLang";
import { langQuery } from "@/lib/lang-params";
import { ownKey } from "@/lib/moderation";
import {
  LANG_LABELS,
  SPEECH_LANG,
  isRtl,
  type Lang,
  type Story,
} from "@/lib/types";

interface StoryClientProps {
  story: Story;
  native?: Lang;
  target?: Lang;
}

export function StoryClient({ story, native: urlNative, target: urlTarget }: StoryClientProps) {
  const { uiLang, t } = useUiLang();
  const { credits } = story;
  // Stored native/target win over the URL seed and update live when
  // changed in settings, so header, reader and mixed mode stay in sync.
  const [prefs] = useHomePrefs({ native: urlNative, target: urlTarget });
  const { native, target } = prefs;
  // Title follows the current story language (seeded by the learning
  // target, matching the card); "Learning X" always names the target.
  const [storyLang] = useStoryLang(native, target);
  const backArrow = isRtl(uiLang) ? "→" : "←";

  return (
    <ModerationGuard moderationKey={ownKey(story.slug)}>
    <div className="space-y-8">
      <Link
        href={`/?${langQuery(native, target)}`}
        className="text-sm font-medium text-amber-700 hover:underline"
      >
        {backArrow} {t.backToLibrary}
      </Link>

      <header className="space-y-2">
        <h1
          dir={isRtl(storyLang) ? "rtl" : "ltr"}
          lang={SPEECH_LANG[storyLang]}
          className="text-4xl font-extrabold text-stone-800"
        >
          {story.titles[storyLang]}
        </h1>
        {uiLang !== storyLang && story.titles[uiLang] && (
          <p
            dir={isRtl(uiLang) ? "rtl" : "ltr"}
            lang={SPEECH_LANG[uiLang]}
            className="text-lg text-stone-500"
          >
            {story.titles[uiLang]}
          </p>
        )}
        <p className="text-sm text-stone-500">
          {fill(t.learningMeta, {
            language: LANG_LABELS[target],
            level: story.level,
            age: t.ageGroups[story.ageGroup],
            minutes: story.minutes,
          })}
          {story.values.length > 0 &&
            ` · 💬 ${story.values.map((v) => termLabel(v, uiLang, target)).join(" · ")}`}
        </p>
        <p className="text-sm text-stone-500">{t.switchHint}</p>
      </header>

      <Reader story={story} native={native} target={target} />

      {(credits.author || credits.source) && (
        <footer className="rounded-2xl bg-white p-4 text-sm text-stone-500 ring-1 ring-amber-100">
          {credits.author && (
            <p>{fill(t.creditsAuthor, { name: credits.author })}</p>
          )}
          {credits.illustrator && (
            <p>{fill(t.creditsIllustrator, { name: credits.illustrator })}</p>
          )}
          {credits.translator && (
            <p>{fill(t.creditsTranslator, { name: credits.translator })}</p>
          )}
          {credits.source && (
            <p>{fill(t.creditsSource, { name: credits.source })}</p>
          )}
          {credits.license && <p>{credits.license}</p>}
        </footer>
      )}
    </div>
    </ModerationGuard>
  );
}
