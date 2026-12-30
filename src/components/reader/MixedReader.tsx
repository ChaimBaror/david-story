"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { setReadStatus, useReadStatus } from "@/components/useReadStatus";
import {
  SettingsSection,
  useAutoAdvance,
  useSettings,
} from "@/components/Settings";
import { nextUnitIndex } from "@/lib/playback";
import { CONCEPT_AUDIO, MIXED_SEGMENTS, type MixedSegment } from "@/lib/mixed/audio";
import {
  CHARACTERS,
  MIXED_STORIES,
  STORY_LANG_LABELS,
  STORY_SPEECH_LANG,
  composePage,
  conceptById,
  conceptForToken,
  isRtlStory,
  needsTransliteration,
  readerNameForms,
  stripPunct,
  transliterationFor,
  type Dosage,
  type LocalizedStoryText,
  type RenderedLine,
  type StoryLang,
} from "@/lib/mixed/core";
import { fill } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import type { Lang, Story } from "@/lib/types";

/** Languages with mixed content + recorded segments in the prototype. */
const PAIR_LANGS: StoryLang[] = ["he", "en", "ar"];

const PREFS_KEY = "sipurei-dod:mixed-prefs";
const PREFS_EVENT = "sipurei-dod:mixed-prefs";

interface MixedPrefs {
  base: StoryLang;
  target: StoryLang;
  dosage: Dosage;
  /** null = follow dosage default (on at 1-2, off at 3-4). */
  translit: boolean | null;
  name: string;
  forms: LocalizedStoryText;
}

const prefsCache = new Map<string, MixedPrefs>();

function readPrefs(defaults: MixedPrefs): MixedPrefs {
  const raw = window.localStorage.getItem(PREFS_KEY);
  if (!raw) return defaults;
  const cached = prefsCache.get(raw);
  if (cached) return cached;
  try {
    const parsed = { ...defaults, ...(JSON.parse(raw) as Partial<MixedPrefs>) };
    if (!PAIR_LANGS.includes(parsed.base)) parsed.base = defaults.base;
    if (!PAIR_LANGS.includes(parsed.target)) parsed.target = defaults.target;
    if (parsed.base === parsed.target) parsed.target = defaults.target;
    prefsCache.set(raw, parsed);
    return parsed;
  } catch {
    return defaults;
  }
}

function subscribePrefs(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(PREFS_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PREFS_EVENT, onChange);
  };
}

/** Mixed-mode choices persisted in localStorage (login sync comes later). */
function useMixedPrefs(
  initialBase: StoryLang,
  initialTarget: StoryLang,
): [MixedPrefs, (patch: Partial<MixedPrefs>) => void] {
  const defaults = useMemo<MixedPrefs>(
    () => ({
      base: initialBase,
      target: initialTarget,
      dosage: 1,
      translit: null,
      name: "",
      forms: readerNameForms(""),
    }),
    [initialBase, initialTarget],
  );
  const prefs = useSyncExternalStore(
    subscribePrefs,
    () => readPrefs(defaults),
    () => defaults,
  );
  function update(patch: Partial<MixedPrefs>) {
    const next = { ...readPrefs(defaults), ...patch };
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(PREFS_EVENT));
  }
  return [prefs, update];
}

/** Same temporary .mp3.b64 delivery as the main reader. */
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
    cached.catch(() => audioUrlCache.delete(url));
    audioUrlCache.set(url, cached);
  }
  return cached;
}

interface MixedReaderProps {
  story: Story;
  initialBase: StoryLang;
  initialTarget: StoryLang;
  onExit: () => void;
}

export function MixedReader({
  story,
  initialBase,
  initialTarget,
  onExit,
}: MixedReaderProps) {
  const mixed = MIXED_STORIES[story.slug];
  const { uiLang, t } = useUiLang();
  const isRead = useReadStatus(story.slug);
  const [prefs, updatePrefs] = useMixedPrefs(initialBase, initialTarget);
  const { base, target, dosage, name, forms } = prefs;
  const translit = prefs.translit ?? dosage <= 2;
  const [pageIndex, setPageIndex] = useState(-1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [playingLine, setPlayingLine] = useState<number | null>(null);
  const [currentWord, setCurrentWord] = useState(-1);
  const [speaking, setSpeaking] = useState(false);
  const [autoAdvance] = useAutoAdvance();
  const autoAdvanceRef = useRef(autoAdvance);
  useEffect(() => {
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);
  const { openSettings } = useSettings();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tokenRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const touchX = useRef<number | null>(null);

  function stopAudio() {
    tokenRef.current += 1;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
    setPlayingLine(null);
    setCurrentWord(-1);
  }

  useEffect(() => stopAudio, []);

  function segmentFor(line: RenderedLine): MixedSegment | undefined {
    const key = line.isShort ? `${line.lineId}-short` : line.lineId;
    return (
      MIXED_SEGMENTS[story.slug]?.[key]?.[line.lang] ??
      MIXED_SEGMENTS[story.slug]?.[line.lineId]?.[line.lang]
    );
  }

  /** Play one segment; resolves when done (or immediately on fallback). */
  function playSegment(
    segment: MixedSegment | undefined,
    line: RenderedLine,
    lineIndex: number,
    rate: number,
    token: number,
  ): Promise<void> {
    return new Promise((resolve) => {
      if (!segment) {
        // No recording for this language yet: browser voice, no highlighting.
        if (!("speechSynthesis" in window)) return resolve();
        const utterance = new SpeechSynthesisUtterance(line.audioText);
        utterance.lang = STORY_SPEECH_LANG[line.lang];
        utterance.rate = 0.9 * rate;
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        setPlayingLine(lineIndex);
        window.speechSynthesis.speak(utterance);
        return;
      }
      loadAudioUrl(segment.audio)
        .then((blobUrl) => {
          if (tokenRef.current !== token) return resolve();
          const audio = new Audio(blobUrl);
          audio.playbackRate = rate;
          audioRef.current = audio;
          setPlayingLine(lineIndex);
          const tick = () => {
            const tNow = audio.currentTime;
            let word = -1;
            for (let i = 0; i < segment.starts.length; i++) {
              if (segment.starts[i] <= tNow) word = i;
              else break;
            }
            setCurrentWord(word);
            if (!audio.paused && !audio.ended) {
              rafRef.current = requestAnimationFrame(tick);
            }
          };
          audio.onplay = () => {
            rafRef.current = requestAnimationFrame(tick);
          };
          audio.onended = () => resolve();
          audio.onerror = () => resolve();
          void audio.play().catch(() => resolve());
        })
        .catch(() => resolve());
    });
  }

  /**
   * Narrate a page, then — with auto-advance on (default) — turn to the
   * next page and keep going until the last page. Word-replay taps and
   * concept cards never chain.
   */
  async function playFromPage(startIndex: number) {
    stopAudio();
    const token = tokenRef.current;
    setSpeaking(true);
    let index = startIndex;
    for (;;) {
      const pageLines = composePage(mixed.pages[index], base, target, dosage, forms);
      for (let i = 0; i < pageLines.length; i++) {
        if (tokenRef.current !== token) return;
        setCurrentWord(-1);
        await playSegment(segmentFor(pageLines[i]), pageLines[i], i, 1, token);
      }
      if (tokenRef.current !== token) return;
      const next = nextUnitIndex(index, mixed.pages.length, autoAdvanceRef.current);
      if (next === null) break;
      index = next;
      setPageIndex(index);
    }
    if (tokenRef.current === token) stopAudio();
  }

  function playPage() {
    if (speaking) {
      stopAudio();
      return;
    }
    if (pageIndex >= 0) void playFromPage(pageIndex);
  }

  /** Tap a target-language word: hear its line again, slowly. No translation. */
  async function replayLineSlow(lines: RenderedLine[], lineIndex: number) {
    stopAudio();
    const token = tokenRef.current;
    setSpeaking(true);
    await playSegment(segmentFor(lines[lineIndex]), lines[lineIndex], lineIndex, 0.65, token);
    if (tokenRef.current === token) stopAudio();
  }

  async function playConcept(conceptId: string) {
    stopAudio();
    const token = tokenRef.current;
    const segment = CONCEPT_AUDIO[conceptId]?.[target];
    const concept = conceptById(conceptId);
    if (!concept) return;
    setSpeaking(true);
    await playSegment(
      segment,
      {
        lineId: conceptId,
        speaker: "star",
        lang: target,
        isTarget: true,
        isShort: false,
        text: concept.forms[target],
        audioText: concept.forms[target],
        concepts: [conceptId],
      },
      -2,
      0.85,
      token,
    );
    if (tokenRef.current === token) stopAudio();
  }

  if (!mixed) return null;

  const page = pageIndex >= 0 ? mixed.pages[pageIndex] : undefined;
  const isLastPage = pageIndex === mixed.pages.length - 1;
  const lines = page
    ? composePage(page, base, target, dosage, forms)
    : [];
  const showTranslit = translit && needsTransliteration(base, target);
  const questionLang: Lang = base === "en" ? "en" : "he";

  function goTo(index: number) {
    const clamped = Math.max(-1, Math.min(mixed.pages.length - 1, index));
    const wasPlaying = speaking;
    setPageIndex(clamped);
    if (wasPlaying && clamped >= 0 && clamped !== pageIndex) {
      // Manual swipe/button while listening: narration follows.
      void playFromPage(clamped);
    } else {
      stopAudio();
    }
  }

  function changePair(which: "base" | "target", lang: StoryLang) {
    stopAudio();
    if (which === "base") {
      updatePrefs(
        lang === target
          ? { base: lang, target: PAIR_LANGS.find((l) => l !== lang) ?? "en" }
          : { base: lang },
      );
    } else {
      updatePrefs(
        lang === base
          ? { target: lang, base: PAIR_LANGS.find((l) => l !== lang) ?? "he" }
          : { target: lang },
      );
    }
  }

  function changeName(value: string) {
    updatePrefs({ name: value, forms: readerNameForms(value) });
  }

  function changeForm(lang: StoryLang, value: string) {
    updatePrefs({ forms: { ...forms, [lang]: value } });
  }

  function renderLine(line: RenderedLine, lineIndex: number) {
    const tokens = line.text.split(/\s+/).filter(Boolean);
    const speakerName =
      line.speaker === "narrator"
        ? t.narrator
        : (CHARACTERS[line.speaker]?.names[line.lang] ?? line.speaker);
    return (
      <div key={line.lineId} className="space-y-1">
        <p className="text-xs font-semibold tracking-wide text-stone-400">
          {speakerName}
        </p>
        <p
          dir={isRtlStory(line.lang) ? "rtl" : "ltr"}
          lang={STORY_SPEECH_LANG[line.lang]}
          className={`text-2xl leading-relaxed font-medium text-stone-800 ${
            isRtlStory(line.lang) ? "text-right" : "text-left"
          }`}
        >
          {tokens.map((token, i) => {
            const isCurrent = playingLine === lineIndex && i === currentWord;
            const isReaderName =
              stripPunct(token) === stripPunct(forms[line.lang]) &&
              name.trim() !== "";
            const conceptId = line.isTarget
              ? conceptForToken(token, line.lang, line.concepts)
              : undefined;
            const translitText =
              line.isTarget && showTranslit
                ? transliterationFor(token, base, target)
                : undefined;
            const word = (
              <span
                className={[
                  isCurrent
                    ? "rounded bg-amber-200 font-extrabold text-stone-900"
                    : "",
                  conceptId ? "font-bold text-teal-700 underline decoration-dotted underline-offset-4" : "",
                  isReaderName ? "rounded bg-amber-100 px-1 font-extrabold text-amber-900" : "",
                ].join(" ")}
              >
                {token}
              </span>
            );
            const inner = translitText ? (
              <span className="inline-flex flex-col items-center align-middle leading-tight">
                {word}
                <span className="text-xs font-normal text-stone-500" dir={base === "he" ? "rtl" : "ltr"}>
                  {translitText}
                </span>
              </span>
            ) : (
              word
            );
            return (
              <span key={i}>
                {line.isTarget ? (
                  <button
                    type="button"
                    onClick={() => void replayLineSlow(lines, lineIndex)}
                    className="cursor-pointer rounded px-0.5 transition hover:bg-teal-50"
                    aria-label={stripPunct(token)}
                  >
                    <bdi>{inner}</bdi>
                  </button>
                ) : (
                  <bdi>{inner}</bdi>
                )}{" "}
              </span>
            );
          })}
        </p>
      </div>
    );
  }

  const controls = (
    <section className="space-y-4 rounded-3xl bg-teal-50 p-5 ring-1 ring-teal-100">
      <p className="text-sm text-stone-600">{t.mixedHint}</p>

      <div className="flex flex-wrap items-end gap-4">
        <label className="space-y-1 text-sm font-semibold text-stone-700">
          <span className="block">{t.iKnow}</span>
          <select
            value={base}
            onChange={(e) => changePair("base", e.target.value as StoryLang)}
            className="rounded-full bg-white px-4 py-2 ring-1 ring-teal-200"
          >
            {PAIR_LANGS.map((lang) => (
              <option key={lang} value={lang}>
                {STORY_LANG_LABELS[lang]}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-semibold text-stone-700">
          <span className="block">{t.imLearning}</span>
          <select
            value={target}
            onChange={(e) => changePair("target", e.target.value as StoryLang)}
            className="rounded-full bg-white px-4 py-2 ring-1 ring-teal-200"
          >
            {PAIR_LANGS.map((lang) => (
              <option key={lang} value={lang}>
                {STORY_LANG_LABELS[lang]}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-44 flex-1 space-y-1 text-sm font-semibold text-stone-700">
          <span className="block">
            {fill(t.howMuchTarget, { language: STORY_LANG_LABELS[target] })}{" "}
            · {t.dosageLabels[dosage - 1]}
          </span>
          <input
            type="range"
            min={1}
            max={4}
            step={1}
            value={dosage}
            aria-label={fill(t.howMuchTarget, {
              language: STORY_LANG_LABELS[target],
            })}
            onChange={(e) => {
              stopAudio();
              updatePrefs({ dosage: Number(e.target.value) as Dosage });
            }}
            className="w-full accent-teal-600"
          />
          <span className="flex justify-between text-xs font-normal text-stone-500">
            {t.dosageLabels.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </span>
        </label>
        {needsTransliteration(base, target) && (
          <label className="flex items-center gap-2 text-sm font-semibold text-stone-700">
            <input
              type="checkbox"
              checked={translit}
              onChange={(e) => updatePrefs({ translit: e.target.checked })}
              className="h-5 w-5 accent-teal-600"
            />
            {t.transliteration}
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <label className="space-y-1 text-sm font-semibold text-stone-700">
          <span className="block">{t.yourName}</span>
          <input
            value={name}
            onChange={(e) => changeName(e.target.value)}
            placeholder={t.namePlaceholder}
            className="rounded-full bg-white px-4 py-2 ring-1 ring-teal-200"
          />
        </label>
        {name.trim() !== "" && (
          <div className="space-y-1">
            <p className="text-xs font-semibold text-stone-500">
              {t.nameInLanguages}
            </p>
            <div className="flex flex-wrap gap-2">
              {PAIR_LANGS.map((lang) => (
                <label key={lang} className="flex items-center gap-1 text-xs text-stone-500">
                  {STORY_LANG_LABELS[lang]}
                  <input
                    value={forms[lang]}
                    dir={isRtlStory(lang) ? "rtl" : "ltr"}
                    onChange={(e) => changeForm(lang, e.target.value)}
                    className="w-24 rounded-full bg-white px-3 py-1 text-sm text-stone-800 ring-1 ring-teal-200"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
      <p className="text-xs text-stone-500">{t.tapWordHint}</p>
    </section>
  );

  const wordsLearned = (
    <section aria-label={t.wordsLearned} className="space-y-4">
      <h2 className="text-2xl font-bold text-stone-800">{t.wordsLearned}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {mixed.concepts.map((conceptId) => {
          const concept = conceptById(conceptId);
          if (!concept) return null;
          const firstPage = mixed.pages.find((p) =>
            p.lines.some((l) => l.concepts.includes(conceptId)),
          );
          const form = concept.forms[target];
          const translitText = showTranslit
            ? form
                .split(/\s+/)
                .map((tok) => transliterationFor(tok, base, target))
                .filter(Boolean)
                .join(" ")
            : "";
          return (
            <div
              key={conceptId}
              className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-teal-100"
            >
              {firstPage && (
                <div className="relative aspect-[4/3] bg-amber-50">
                  <Image
                    src={firstPage.image}
                    alt={form}
                    fill
                    sizes="(max-width: 640px) 50vw, 256px"
                    className="object-contain"
                  />
                </div>
              )}
              <div className="flex items-center justify-between gap-2 p-3">
                <div>
                  <p
                    dir={isRtlStory(target) ? "rtl" : "ltr"}
                    lang={STORY_SPEECH_LANG[target]}
                    className="text-xl font-bold text-teal-800"
                  >
                    {form}
                  </p>
                  {translitText && (
                    <p className="text-xs text-stone-500">{translitText}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void playConcept(conceptId)}
                  aria-label={`${t.listen}: ${form}`}
                  className="rounded-full bg-teal-100 px-3 py-2 text-sm font-semibold text-teal-900 transition hover:bg-teal-200"
                >
                  🔊
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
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
              dir={questionLang === "he" ? "rtl" : "ltr"}
              className="text-lg font-semibold text-stone-800"
            >
              {question.prompt[questionLang]}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {question.options[questionLang].map((option, index) => {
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
    </section>
  );

  /** Compact in-flow summary; pair/dosage/name live in the settings sheet. */
  const settingsBar = (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={openSettings}
        aria-label={t.settings}
        className="rounded-full bg-teal-600 px-4 py-2 font-semibold text-white transition hover:bg-teal-700"
      >
        🌙 {STORY_LANG_LABELS[base]} ← {STORY_LANG_LABELS[target]} ·{" "}
        {t.dosageLabels[dosage - 1]}
      </button>
      <button
        type="button"
        onClick={() => { stopAudio(); onExit(); }}
        className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-teal-900 ring-1 ring-teal-200 transition hover:bg-teal-100"
      >
        {t.mixedExit}
      </button>
    </div>
  );

  return (
    <div className="space-y-8">
      <SettingsSection>{controls}</SettingsSection>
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
          const forward = isRtlStory(base) ? delta > 0 : delta < 0;
          goTo(pageIndex + (forward ? 1 : -1));
        }}
      >
        <div className="relative aspect-[4/3] w-full bg-amber-50">
          <Image
            key={page?.image ?? story.coverImage}
            src={page?.image ?? story.coverImage ?? ""}
            alt={
              page === undefined
                ? fill(t.coverAlt, { title: story.titles[questionLang] })
                : fill(t.pageAlt, {
                    page: pageIndex + 1,
                    title: story.titles[questionLang],
                  })
            }
            fill
            priority={pageIndex <= 0}
            sizes="(max-width: 640px) 100vw, 768px"
            className="object-contain"
          />
        </div>

        <div className="space-y-5 p-5 sm:p-7">
          {page === undefined ? (
            <div className="space-y-2 text-center">
              <h2
                dir={isRtlStory(base) ? "rtl" : "ltr"}
                lang={STORY_SPEECH_LANG[base]}
                className="text-3xl font-extrabold text-stone-800"
              >
                {mixed.titles[base]}
              </h2>
              <p className="text-base text-stone-500">
                {STORY_LANG_LABELS[base]} ← {STORY_LANG_LABELS[target]} ·{" "}
                {t.dosageLabels[dosage - 1]}
              </p>
            </div>
          ) : (
            <>
              <div className="min-h-32 space-y-4">
                {lines.map((line, i) => renderLine(line, i))}
              </div>
              <button
                type="button"
                onClick={playPage}
                aria-label={t.listenPage}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 font-medium whitespace-nowrap transition ${
                  speaking
                    ? "bg-teal-600 text-white"
                    : "bg-teal-100 text-teal-900 hover:bg-teal-200"
                }`}
              >
                {speaking ? t.pause : t.listen}
              </button>
            </>
          )}

          <nav
            aria-label={t.pageNav}
            className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 pt-2"
          >
            <button
              type="button"
              onClick={() => goTo(pageIndex - 1)}
              disabled={pageIndex === -1}
              className="inline-flex min-h-12 shrink-0 items-center gap-1.5 justify-self-start rounded-full bg-amber-100 px-4 py-2.5 font-semibold whitespace-nowrap text-amber-900 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {uiLang === "he" ? "→" : "←"} {t.prev}
            </button>
            <span className="text-center text-xs font-medium whitespace-nowrap text-stone-500 sm:text-sm" aria-live="polite">
              {page === undefined
                ? t.cover
                : fill(t.pageOf, {
                    page: pageIndex + 1,
                    total: mixed.pages.length,
                  })}
            </span>
            <button
              type="button"
              onClick={() => goTo(pageIndex + 1)}
              disabled={isLastPage}
              className="inline-flex min-h-12 shrink-0 items-center gap-1.5 justify-self-end rounded-full bg-amber-500 px-4 py-2.5 font-semibold whitespace-nowrap text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {page === undefined ? t.startReading : t.next}{" "}
              {uiLang === "he" ? "←" : "→"}
            </button>
          </nav>
        </div>
      </section>

      {isLastPage && (
        <>
          {wordsLearned}
          {questions}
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
        </>
      )}
    </div>
  );
}
