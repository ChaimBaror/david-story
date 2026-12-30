"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { setReadStatus, useReadStatus } from "@/components/useReadStatus";
import { fill } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import {
  LANG_LABELS,
  SPEECH_LANG,
  isRtl,
  type Lang,
  type Page,
  type Story,
} from "@/lib/types";

interface ReaderProps {
  story: Story;
  native: Lang;
  target: Lang;
}

/** Switcher order: Hebrew first, then the learning languages. */
const SWITCHER_LANGS: Lang[] = ["he", "en", "es", "fr"];

export function Reader({ story, target }: ReaderProps) {
  const [lang, setLang] = useState<Lang>(target);
  // -1 is the cover; 0..pages.length-1 are the illustrated pages.
  const [pageIndex, setPageIndex] = useState(-1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [speaking, setSpeaking] = useState(false);
  const touchX = useRef<number | null>(null);
  const isRead = useReadStatus(story.slug);
  const { uiLang, t } = useUiLang();

  const isPictureBook = story.pages.length > 0;
  const page: Page | undefined =
    pageIndex >= 0 ? story.pages[pageIndex] : undefined;
  const isLastPage = pageIndex === story.pages.length - 1;

  function speak(text: string) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANG[lang];
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function goTo(index: number) {
    setPageIndex(Math.max(-1, Math.min(story.pages.length - 1, index)));
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  const answeredCount = Object.keys(answers).length;
  const correctCount = story.questions.filter(
    (q) => answers[q.id] === q.correctIndex,
  ).length;

  const languageSwitcher = (
    <div
      role="group"
      aria-label={t.storyLanguage}
      className="flex flex-wrap justify-center gap-2"
    >
      {SWITCHER_LANGS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={lang === option}
          onClick={() => setLang(option)}
          className={`rounded-full px-4 py-2 text-base font-semibold ring-1 transition ${
            lang === option
              ? "bg-amber-500 text-white ring-amber-500"
              : "bg-white text-amber-900 ring-amber-200 hover:bg-amber-100"
          }`}
        >
          {LANG_LABELS[option]}
        </button>
      ))}
    </div>
  );

  const questions = story.questions.length > 0 && (
    <section aria-label={t.questions} className="space-y-4">
      <h2 className="text-2xl font-bold text-stone-800">{t.questions}</h2>
      {story.questions.map((question) => {
        const chosen = answers[question.id];
        return (
          <div
            key={question.id}
            className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-100"
          >
            <p
              dir={isRtl(lang) ? "rtl" : "ltr"}
              lang={SPEECH_LANG[lang]}
              className={`text-lg font-semibold text-stone-800 ${
                isRtl(lang) ? "text-right" : "text-left"
              }`}
            >
              {question.prompt[lang]}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {question.options[lang].map((option, index) => {
                const isChosen = chosen === index;
                const isCorrect = index === question.correctIndex;
                const style =
                  chosen === undefined
                    ? "bg-amber-50 text-stone-800 ring-amber-200 hover:bg-amber-100"
                    : isCorrect
                      ? "bg-green-100 text-green-900 ring-green-400"
                      : isChosen
                        ? "bg-red-100 text-red-900 ring-red-400"
                        : "bg-stone-50 text-stone-500 ring-stone-200";
                return (
                  <button
                    key={index}
                    type="button"
                    dir={isRtl(lang) ? "rtl" : "ltr"}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [question.id]: index }))
                    }
                    className={`rounded-full px-4 py-2 ring-1 transition ${style}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {chosen !== undefined && (
              <p className="mt-2 text-sm font-medium">
                {chosen === question.correctIndex ? t.correct : t.notQuite}
              </p>
            )}
          </div>
        );
      })}
      {answeredCount === story.questions.length && (
        <p className="text-base font-semibold text-stone-700">
          {fill(t.finishedScore, {
            correct: correctCount,
            total: story.questions.length,
          })}
        </p>
      )}
    </section>
  );

  const markReadButton = (
    <button
      type="button"
      onClick={() => setReadStatus(story.slug, !isRead)}
      className={`rounded-full px-5 py-2 font-semibold transition ${
        isRead
          ? "bg-green-600 text-white hover:bg-green-700"
          : "bg-amber-500 text-white hover:bg-amber-600"
      }`}
    >
      {isRead ? t.readUndo : t.markRead}
    </button>
  );

  if (!isPictureBook) {
    // Text-only story (e.g. the original adult story): clean reading,
    // language switcher + narration, no translation UI.
    return (
      <div className="space-y-10">
        {languageSwitcher}
        <section aria-label={t.storyAria} className="space-y-4">
          {story.sentences.map((sentence) => (
            <div
              key={sentence.id}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-100"
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => speak(sentence.text[lang])}
                  aria-label={t.listenSentence}
                  className="mt-1 shrink-0 rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900 transition hover:bg-amber-200"
                >
                  {t.listen}
                </button>
                <p
                  dir={isRtl(lang) ? "rtl" : "ltr"}
                  lang={SPEECH_LANG[lang]}
                  className={`flex-1 text-xl leading-relaxed text-stone-800 ${
                    isRtl(lang) ? "text-right" : "text-left"
                  }`}
                >
                  {sentence.text[lang]}
                </p>
              </div>
            </div>
          ))}
        </section>
        {questions}
        {markReadButton}
      </div>
    );
  }

  const pageText =
    page === undefined
      ? undefined
      : lang === "he" && page.textNikud
        ? page.textNikud
        : page.text[lang];

  return (
    <div className="space-y-8">
      {languageSwitcher}

      <section
        aria-label={t.pictureBookAria}
        className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-amber-100"
        onTouchStart={(event) => {
          touchX.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (touchX.current === null) return;
          const delta = event.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(delta) < 48) return;
          // Swipe left = next page in LTR reading; in RTL it is reversed.
          const forward = isRtl(lang) ? delta > 0 : delta < 0;
          goTo(pageIndex + (forward ? 1 : -1));
        }}
      >
        <div className="relative aspect-[3/4] w-full bg-amber-50 sm:aspect-[4/3]">
          <Image
            key={page?.image ?? story.coverImage}
            src={page?.image ?? story.coverImage ?? ""}
            alt={
              page === undefined
                ? fill(t.coverAlt, { title: story.titles[lang] })
                : fill(t.pageAlt, {
                    page: pageIndex + 1,
                    title: story.titles[lang],
                  })
            }
            fill
            priority={pageIndex <= 0}
            sizes="(max-width: 640px) 100vw, 768px"
            className="object-contain"
          />
        </div>

        <div className="space-y-4 p-5 sm:p-7">
          {page === undefined ? (
            <div className="space-y-2 text-center">
              <h2
                dir={isRtl(lang) ? "rtl" : "ltr"}
                lang={SPEECH_LANG[lang]}
                className="text-3xl font-extrabold text-stone-800"
              >
                {story.titles[lang]}
              </h2>
              {story.credits.author && (
                <p className="text-base text-stone-500">
                  {fill(t.byAuthor, { name: story.credits.author })}
                  {story.credits.illustrator &&
                    ` · ${fill(t.illustratorInline, {
                      name: story.credits.illustrator,
                    })}`}
                </p>
              )}
            </div>
          ) : (
            <>
              <p
                dir={isRtl(lang) ? "rtl" : "ltr"}
                lang={SPEECH_LANG[lang]}
                className={`min-h-20 text-2xl leading-relaxed font-medium text-stone-800 ${
                  isRtl(lang) ? "text-right" : "text-left"
                }`}
              >
                {pageText}
              </p>
              <button
                type="button"
                onClick={() => speak(page.text[lang])}
                aria-label={t.listenPage}
                className={`rounded-full px-4 py-2 font-medium transition ${
                  speaking
                    ? "bg-amber-500 text-white"
                    : "bg-amber-100 text-amber-900 hover:bg-amber-200"
                }`}
              >
                {t.listen}
              </button>
            </>
          )}

          <nav
            aria-label={t.pageNav}
            className="flex items-center justify-between gap-3 pt-2"
          >
            <button
              type="button"
              onClick={() => goTo(pageIndex - 1)}
              disabled={pageIndex === -1}
              className="rounded-full bg-amber-100 px-5 py-2.5 font-semibold text-amber-900 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isRtl(uiLang) ? "→" : "←"} {t.prev}
            </button>
            <span className="text-sm font-medium text-stone-500" aria-live="polite">
              {page === undefined
                ? t.cover
                : fill(t.pageOf, {
                    page: pageIndex + 1,
                    total: story.pages.length,
                  })}
            </span>
            <button
              type="button"
              onClick={() => goTo(pageIndex + 1)}
              disabled={isLastPage}
              className="rounded-full bg-amber-500 px-5 py-2.5 font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {page === undefined ? t.startReading : t.next}{" "}
              {isRtl(uiLang) ? "←" : "→"}
            </button>
          </nav>
        </div>
      </section>

      {isLastPage && (
        <>
          {questions}
          {markReadButton}
        </>
      )}
    </div>
  );
}
