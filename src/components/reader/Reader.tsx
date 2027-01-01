"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { setReadStatus, useReadStatus } from "@/components/useReadStatus";
import { MixedReader } from "@/components/reader/MixedReader";
import { PageFlip } from "@/components/reader/PageFlip";
import { BookSpread, type PagePart } from "@/components/reader/BookSpread";
import { EdgeTurn, ReaderProgress } from "@/components/reader/ReaderNav";
import { LanguageSelect } from "@/components/reader/LanguageSelect";
import { usePreloadImages } from "@/components/reader/usePreloadImages";
import { ListenButton } from "@/components/reader/ListenButton";
import { useNarrationRate } from "@/components/reader/useNarrationRate";
import { useNarrationGuard } from "@/components/reader/useNarrationGuard";
import {
  nextPageIndex,
  prevPageIndex,
  spreadKey,
  spreadPages,
} from "@/lib/book-view";
import {
  SettingsSection,
  useAutoAdvance,
  useBookView,
} from "@/components/Settings";
import { rememberLastRead } from "@/components/useLastRead";
import { useStoryLang } from "@/components/useStoryLang";
import { useHomePrefs } from "@/components/useHomePrefs";
import { trackActivity } from "@/components/useLearnedPrefs";
import { nextUnitIndex } from "@/lib/playback";
import { NARRATION } from "@/lib/data/narration";
import { MIXED_STORIES, type StoryLang } from "@/lib/mixed/core";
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
const SWITCHER_LANGS: Lang[] = ["en", "he", "es", "fr"];

/**
 * Temporary base64 audio delivery: narration ships as `*.mp3.b64` text
 * (binary upload to GitHub is currently unavailable). Fetch once per URL,
 * decode to a Blob URL, and cache the promise for the session.
 * See scripts/encode-audio.mjs.
 */
const audioUrlCache = new Map<string, Promise<string>>();

function loadAudioUrl(url: string): Promise<string> {
  let cached = audioUrlCache.get(url);
  if (!cached) {
    cached = (async () => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`audio fetch failed: ${response.status}`);
      const base64 = (await response.text()).replace(/\s+/g, "");
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
    })();
    // Don't cache failures — a later tap may succeed.
    cached.catch(() => audioUrlCache.delete(url));
    audioUrlCache.set(url, cached);
  }
  return cached;
}

export function Reader({ story, native, target }: ReaderProps) {
  const [mixedMode, setMixedMode] = useState(false);
  // Story opens in the learning target (matching the card title and
  // "Learning X"); an in-reader switch is a session override only and
  // never rewrites the stored native/target choice.
  const [lang, setStoryLang] = useStoryLang(native, target);
  const [homePrefs, setHomePrefs] = useHomePrefs();
  // -1 is the cover; 0..pages.length-1 are the illustrated pages.
  const [pageIndex, setPageIndex] = useState(-1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [speaking, setSpeaking] = useState(false);
  const [playingUnit, setPlayingUnit] = useState<number | null>(null);
  const [loadingUnit, setLoadingUnit] = useState<number | null>(null);
  const [currentWord, setCurrentWord] = useState(-1);
  const [progress, setProgress] = useState(0);
  const [narrationRate] = useNarrationRate();
  const narrationRateRef = useRef(narrationRate);
  useEffect(() => {
    narrationRateRef.current = narrationRate;
  }, [narrationRate]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speakTokenRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const touchX = useRef<number | null>(null);
  const isRead = useReadStatus(story.slug);
  const { uiLang, t } = useUiLang();
  const [autoAdvance] = useAutoAdvance();
  const autoAdvanceRef = useRef(autoAdvance);
  useEffect(() => {
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);
  const [bookView] = useBookView();
  // Load every illustration up front (idle, low priority) so page
  // turns never wait; sizes match what the reader displays.
  usePreloadImages(
    [story.coverImage],
    "(max-width: 640px) 100vw, 768px",
  );
  usePreloadImages(
    story.pages.map((pg) => pg.image),
    bookView ? "(max-width: 640px) 50vw, 512px" : "(max-width: 640px) 100vw, 768px",
  );

  useEffect(() => {
    rememberLastRead("own", story.slug);
    trackActivity({
      kind: "open",
      source: "own",
      slug: story.slug,
      topics: [...story.topics, ...story.values],
      ageGroup: story.ageGroup,
      minutes: story.minutes,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story.slug]);

  const finishedRef = useRef(false);
  useEffect(() => {
    if (
      !finishedRef.current &&
      story.pages.length > 0 &&
      pageIndex === story.pages.length - 1
    ) {
      finishedRef.current = true;
      trackActivity({
        kind: "finish",
        source: "own",
        slug: story.slug,
        topics: [...story.topics, ...story.values],
        ageGroup: story.ageGroup,
        minutes: story.minutes,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageIndex, story.slug, bookView]);

  const isPictureBook = story.pages.length > 0;
  const isLastPage = pageIndex === story.pages.length - 1;

  // Single-playback guard + guaranteed silence on unmount/exit.
  const narrationGuard = useNarrationGuard();

  function stopAudio() {
    narrationGuard.release();
    speakTokenRef.current += 1;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
    setPlayingUnit(null);
    setLoadingUnit(null);
    setCurrentWord(-1);
    setProgress(0);
  }

  useEffect(() => {
    narrationGuard.registerStop(stopAudio);
  });

  function setLang(next: Lang) {
    stopAudio();
    setStoryLang(next);
  }

  const totalUnits = isPictureBook ? story.pages.length : story.sentences.length;

  function unitText(unitIndex: number): string {
    return isPictureBook
      ? story.pages[unitIndex].text[lang]
      : story.sentences[unitIndex].text[lang];
  }

  /**
   * A unit finished naturally: with auto-advance on (default) turn the
   * page / move to the next sentence and keep narrating; at the last
   * unit, stop. Pausing or navigating manually never triggers this.
   */
  function handleUnitEnded(unitIndex: number) {
    const next = nextUnitIndex(unitIndex, totalUnits, autoAdvanceRef.current);
    if (next === null) {
      stopAudio();
      return;
    }
    if (isPictureBook) {
      setPageIndex(next);
    } else {
      document
        .getElementById(`sentence-${next}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    startUnit(next);
  }

  function speakFallback(text: string, unitIndex: number) {
    // Fallback: browser voice, no word highlighting.
    if (!("speechSynthesis" in window)) return;
    stopAudio();
    narrationGuard.claim();
    const token = speakTokenRef.current;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANG[lang];
    utterance.rate = 0.9 * narrationRateRef.current;
    utterance.onend = () => {
      if (speakTokenRef.current === token) handleUnitEnded(unitIndex);
    };
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    setPlayingUnit(unitIndex);
    const estimatedMs =
      Math.max(text.split(/\s+/).filter(Boolean).length * 450, 1000) /
      narrationRateRef.current;
    let startedAt: number | null = null;
    const tick = (now: number) => {
      if (speakTokenRef.current !== token) return;
      if (startedAt === null) startedAt = now;
      setProgress(Math.min(1, (now - startedAt) / estimatedMs));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    window.speechSynthesis.speak(utterance);
  }

  function speak(unitIndex: number, text: string) {
    if (playingUnit === unitIndex && audioRef.current) {
      // Pause / resume the current page; resuming still auto-advances
      // when the page ends naturally.
      if (audioRef.current.paused) {
        narrationGuard.claim();
        void audioRef.current.play();
        setSpeaking(true);
      } else {
        audioRef.current.pause();
        setSpeaking(false);
      }
      return;
    }
    startUnit(unitIndex, text);
  }

  function startUnit(unitIndex: number, text = unitText(unitIndex)) {
    const embedded = (isPictureBook ? story.pages : story.sentences)[
      unitIndex
    ]?.narration?.[lang];
    const unit = embedded ?? NARRATION[story.slug]?.[lang]?.[unitIndex];
    if (!unit) {
      speakFallback(text, unitIndex);
      return;
    }
    stopAudio();
    narrationGuard.claim();
    const token = speakTokenRef.current;
    setLoadingUnit(unitIndex);
    loadAudioUrl(unit.audio)
      .then((blobUrl) => {
        // Page/language changed (or stopped) while loading: drop it.
        if (speakTokenRef.current !== token) return;
        setLoadingUnit(null);
        const audio = new Audio(blobUrl);
        audio.playbackRate = narrationRateRef.current;
        audioRef.current = audio;
        setPlayingUnit(unitIndex);
        setSpeaking(true);
        const tick = () => {
          const tNow = audio.currentTime;
          let word = -1;
          for (let i = 0; i < unit.starts.length; i++) {
            if (unit.starts[i] <= tNow) word = i;
            else break;
          }
          setCurrentWord(word);
          audio.playbackRate = narrationRateRef.current;
          if (audio.duration > 0) setProgress(tNow / audio.duration);
          if (!audio.paused && !audio.ended) rafRef.current = requestAnimationFrame(tick);
        };
        audio.onplay = () => { rafRef.current = requestAnimationFrame(tick); };
        audio.onended = () => {
          if (speakTokenRef.current === token) handleUnitEnded(unitIndex);
        };
        audio.onerror = () => {
          if (speakTokenRef.current === token) speakFallback(text, unitIndex);
        };
        void audio.play().catch(() => {
          if (speakTokenRef.current === token) speakFallback(text, unitIndex);
        });
      })
      .catch(() => {
        if (speakTokenRef.current === token) speakFallback(text, unitIndex);
      });
  }

  function renderWords(unitIndex: number, text: string) {
    return text.split(" ").map((word, i) => (
      <span
        key={i}
        className={
          playingUnit === unitIndex && i === currentWord
            ? "rounded bg-amber-200 text-stone-900 shadow-[0_0_0_3px_rgb(253,230,138)]"
            : undefined
        }
      >
        {word}
        {i < text.split(" ").length - 1 ? " " : ""}
      </span>
    ));
  }

  function goTo(index: number) {
    const clamped = Math.max(-1, Math.min(story.pages.length - 1, index));
    const wasPlaying = speaking || loadingUnit !== null;
    setPageIndex(clamped);
    if (wasPlaying && clamped >= 0 && clamped !== pageIndex) {
      // Manual swipe/button while listening: narration follows to the
      // new page instead of stopping. Going to the cover, or navigating
      // while paused, stops playback.
      startUnit(clamped);
    } else {
      stopAudio();
    }
  }

  const answeredCount = Object.keys(answers).length;
  const correctCount = story.questions.filter(
    (q) => answers[q.id] === q.correctIndex,
  ).length;

  /** Settings-sheet mirror of the in-reader language selection. */
  const languageSwitcher = (
    <LanguageSelect
      fill
      label={t.storyLanguage}
      options={SWITCHER_LANGS.map((option) => ({
        value: option,
        label: LANG_LABELS[option],
      }))}
      value={lang}
      onChange={setLang}
    />
  );

  // Mixed content from the content provider wins; bundled local mixed
  // stories are the fallback.
  const hasMixed = Boolean(story.mixed ?? MIXED_STORIES[story.slug]);

  /**
   * Mixed-mode entry as a compact chip inside the same book bar as
   * the language selection — one unified control group instead of
   * a giant standalone CTA under it. Full wording stays as the
   * accessible label / tooltip.
   */
  const mixedToggle = hasMixed && (
    <button
      type="button"
      onClick={() => { stopAudio(); setMixedMode(true); }}
      aria-label={t.mixedMode}
      title={t.mixedMode}
      className="min-h-11 shrink-0 rounded-lg bg-gradient-to-b from-teal-600 to-teal-700 px-4 py-2 text-sm font-bold whitespace-nowrap text-white shadow-sm ring-1 ring-inset ring-white/25 transition hover:from-teal-500 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
    >
      {t.mixedModeShort}
    </button>
  );

  /**
   * Story-language selection, always visible above the
   * reader — switching language must never require hunting through
   * the settings sheet (which mirrors the same state).
   */
  const settingsBar = (
    <LanguageSelect
      label={t.storyLanguage}
      options={SWITCHER_LANGS.map((option) => ({
        value: option,
        label: LANG_LABELS[option],
      }))}
      value={lang}
      onChange={setLang}
      trailing={isPictureBook ? mixedToggle : undefined}
    />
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

  if (mixedMode && hasMixed) {
    const pairLangs: StoryLang[] = ["he", "en", "ar"];
    const initialBase: StoryLang = pairLangs.includes(native) ? native : "he";
    let initialTarget: StoryLang = pairLangs.includes(target) ? target : "ar";
    if (initialTarget === initialBase) {
      initialTarget = initialBase === "he" ? "ar" : "he";
    }
    return (
      <MixedReader
        story={story}
        initialBase={initialBase}
        initialTarget={initialTarget}
        onPairChange={(base, mixedTarget) => {
          // Keep settings in sync for pairs the settings can represent
          // (Arabic target stays mixed-only; settings have no Arabic).
          const langs: Lang[] = ["he", "en", "es", "fr"];
          if (
            langs.includes(base as Lang) &&
            langs.includes(mixedTarget as Lang)
          ) {
            setHomePrefs({
              ...homePrefs,
              native: base as Lang,
              target: mixedTarget as Lang,
            });
          }
        }}
        onExit={() => setMixedMode(false)}
      />
    );
  }

  if (!isPictureBook) {
    // Text-only story (e.g. the original adult story): clean reading,
    // language switcher + narration, no translation UI.
    return (
      <div className="space-y-6">
        <SettingsSection>{languageSwitcher}</SettingsSection>
        {settingsBar}
        <section aria-label={t.storyAria} className="space-y-4">
          {story.sentences.map((sentence, sentenceIndex) => (
            <div
              key={sentence.id}
              id={`sentence-${sentenceIndex}`}
              className="scroll-mt-24 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-100"
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => speak(sentenceIndex, sentence.text[lang])}
                  aria-label={t.listenSentence}
                  className="mt-1 shrink-0 rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900 transition hover:bg-amber-200"
                >
                  {loadingUnit === sentenceIndex ? t.loading : playingUnit === sentenceIndex && speaking ? `⏸ ${t.pause}` : `▶ ${t.listen}`}
                </button>
                <p
                  dir={isRtl(lang) ? "rtl" : "ltr"}
                  lang={SPEECH_LANG[lang]}
                  className={`flex-1 text-xl leading-relaxed text-stone-800 ${
                    isRtl(lang) ? "text-right" : "text-left"
                  }`}
                >
                  {renderWords(sentenceIndex, sentence.text[lang])}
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

  const totalPages = story.pages.length;
  const visiblePages = bookView
    ? spreadPages(pageIndex, totalPages)
    : [pageIndex];
  const atEnd = isLastPage;

  /** One page (cover when index is -1): illustration + text + listen. */
  function renderPage(index: number, part: PagePart) {
    const compact = part === "illustration";
    const pg: Page | undefined = index >= 0 ? story.pages[index] : undefined;
    const text =
      pg === undefined
        ? undefined
        : lang === "he" && pg.textNikud
          ? pg.textNikud
          : pg.text[lang];
    const isPlayingThis = playingUnit === index;
    const illustration = (
        <div
          className={`relative aspect-[4/3] w-full bg-amber-50 ${pg === undefined ? "cursor-pointer" : ""}`}
          {...(pg === undefined
            ? {
                role: "button",
                tabIndex: 0,
                "aria-label": t.listen,
                onClick: () => {
                  setPageIndex(0);
                  startUnit(0);
                },
                onKeyDown: (event: React.KeyboardEvent) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setPageIndex(0);
                    startUnit(0);
                  }
                },
              }
            : {})}
        >
          <Image
            key={pg?.image ?? story.coverImage}
            src={pg?.image ?? story.coverImage ?? ""}
            alt={
              pg === undefined
                ? fill(t.coverAlt, { title: story.titles[lang] })
                : fill(t.pageAlt, {
                    page: index + 1,
                    title: story.titles[lang],
                  })
            }
            fill
            priority={index <= 0}
            sizes={
              compact
                ? "(max-width: 640px) 50vw, 512px"
                : "(max-width: 640px) 100vw, 768px"
            }
            className="object-contain"
          />
          {pg === undefined && (
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center"
            >
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-500/90 text-4xl text-white shadow-lg ring-4 ring-white/70 transition hover:scale-105">
                ▶
              </span>
            </span>
          )}
        </div>
    );
    const textBlock = (
        <div
          className={`space-y-4 pb-2 ${compact ? "p-3 sm:p-5" : "p-5 sm:p-7"}`}
        >
          {pg === undefined ? (
            <div className="space-y-2 text-center">
              <h2
                dir={isRtl(lang) ? "rtl" : "ltr"}
                lang={SPEECH_LANG[lang]}
                className="text-3xl font-extrabold text-stone-800"
              >
                {story.titles[lang]}
              </h2>
            </div>
          ) : (
            <>
              <p
                dir={isRtl(lang) ? "rtl" : "ltr"}
                lang={SPEECH_LANG[lang]}
                className={`leading-relaxed font-medium text-stone-800 ${
                  compact
                    ? "min-h-14 text-base sm:text-xl"
                    : "min-h-20 text-2xl"
                } ${isRtl(lang) ? "text-right" : "text-left"}`}
              >
                {text !== undefined && renderWords(index, text)}
              </p>
              <ListenButton
                compact={compact}
                state={
                  loadingUnit === index
                    ? "loading"
                    : isPlayingThis && speaking
                      ? "playing"
                      : isPlayingThis
                        ? "paused"
                        : "idle"
                }
                progress={isPlayingThis ? progress : 0}
                onToggle={() => {
                  if (index !== pageIndex) setPageIndex(index);
                  speak(index, pg.text[lang]);
                }}
                onRestart={() => {
                  if (index !== pageIndex) setPageIndex(index);
                  startUnit(index);
                }}
              />
            </>
          )}
        </div>
    );
    if (part === "illustration") return illustration;
    if (part === "text") return textBlock;
    return (
      <>
        {illustration}
        {textBlock}
      </>
    );
  }

  return (
    <div className="space-y-6">
      <SettingsSection>{languageSwitcher}</SettingsSection>
      {settingsBar}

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
          goTo(
            forward
              ? nextPageIndex(pageIndex, totalPages, bookView)
              : prevPageIndex(pageIndex, totalPages, bookView),
          );
        }}
      >
        <div className="relative @container">
        <PageFlip
          key={bookView ? "book" : "single"}
          pageKey={bookView ? spreadKey(pageIndex) : pageIndex}
          rtl={isRtl(lang)}
        >
          <BookSpread
            bookView={bookView}
            rtl={isRtl(lang)}
            pages={visiblePages}
            activeIndex={pageIndex}
            renderPage={renderPage}
            onSelectPage={(index) => goTo(index)}
            pageLabel={(index) =>
              fill(t.pageOf, { page: index + 1, total: totalPages })
            }
          />
        </PageFlip>
        <EdgeTurn
          pageIndex={pageIndex}
          totalPages={totalPages}
          bookView={bookView}
          rtl={isRtl(lang)}
          onGo={goTo}
        />
        </div>
        <ReaderProgress
          pageIndex={pageIndex}
          totalPages={totalPages}
          visiblePages={visiblePages}
          thumbnails={[story.coverImage, ...story.pages.map((pg) => pg.image)]}
          onGo={goTo}
        />
      </section>

      {atEnd && (
        <>
          {questions}
          {markReadButton}
        </>
      )}
    </div>
  );
}
