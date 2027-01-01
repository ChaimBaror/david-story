"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { setReadStatus, useReadStatus } from "@/components/useReadStatus";
import {
  SettingsSection,
  useAutoAdvance,
  useBookView,
} from "@/components/Settings";
import { BookSpread, type PagePart } from "@/components/reader/BookSpread";
import { EdgeTurn, ReaderProgress } from "@/components/reader/ReaderNav";
import {
  BookSelect,
  LanguageSelect,
} from "@/components/reader/LanguageSelect";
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
import { nextUnitIndex } from "@/lib/playback";
import { PageFlip } from "@/components/reader/PageFlip";
import { CONCEPT_AUDIO, MIXED_SEGMENTS, type MixedSegment } from "@/lib/mixed/audio";
import {
  CHARACTERS,
  CONCEPTS,
  MIXED_STORIES,
  STORY_LANG_LABELS,
  STORY_SPEECH_LANG,
  composePage,
  conceptById,
  conceptForToken,
  isRtlStory,
  needsTransliteration,
  stripPunct,
  transliterationFor,
  type Dosage,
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
}

const prefsCache = new Map<string, MixedPrefs>();

function readPrefs(defaults: MixedPrefs): MixedPrefs {
  const raw = window.localStorage.getItem(PREFS_KEY);
  if (!raw) return defaults;
  const cached = prefsCache.get(raw);
  if (cached) return cached;
  try {
    const stored = JSON.parse(raw) as Partial<MixedPrefs> &
      Record<string, unknown>;
    // Reader-name personalization was removed; drop legacy fields.
    delete stored.name;
    delete stored.forms;
    // Base/target are NOT restored from storage: they come from the
    // native/learning settings (props), so mixed mode and settings
    // can never disagree. Only dosage/translit persist here.
    const parsed = {
      ...defaults,
      dosage: stored.dosage ?? defaults.dosage,
      translit: stored.translit ?? defaults.translit,
    };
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
  onPairChange?: (base: StoryLang, target: StoryLang) => void,
): [MixedPrefs, (patch: Partial<MixedPrefs>) => void] {
  const defaults = useMemo<MixedPrefs>(
    () => ({
      base: initialBase,
      target: initialTarget,
      dosage: 1,
      translit: null,
    }),
    [initialBase, initialTarget],
  );
  const stored = useSyncExternalStore(
    subscribePrefs,
    () => readPrefs(defaults),
    () => defaults,
  );
  // Pair follows the settings props; a change inside mixed mode is a
  // local override reported back so settings update too. When the
  // props change (settings edited), the override clears.
  const pairKey = `${initialBase}>${initialTarget}`;
  const [override, setOverride] = useState<{
    key: string;
    base: StoryLang;
    target: StoryLang;
  } | null>(null);
  const pair =
    override?.key === pairKey
      ? override
      : { base: initialBase, target: initialTarget };
  const prefs: MixedPrefs = { ...stored, base: pair.base, target: pair.target };
  function update(patch: Partial<MixedPrefs>) {
    if (patch.base !== undefined || patch.target !== undefined) {
      const nextPair = {
        base: patch.base ?? pair.base,
        target: patch.target ?? pair.target,
      };
      setOverride({ key: pairKey, ...nextPair });
      onPairChange?.(nextPair.base, nextPair.target);
    }
    if (patch.dosage !== undefined || patch.translit !== undefined) {
      const next = {
        dosage: patch.dosage ?? stored.dosage,
        translit: patch.translit ?? stored.translit,
      };
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(PREFS_EVENT));
    }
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
  onPairChange?: (base: StoryLang, target: StoryLang) => void;
  onExit: () => void;
}

export function MixedReader({
  story,
  initialBase,
  initialTarget,
  onPairChange,
  onExit,
}: MixedReaderProps) {
  // Provider-supplied mixed content (content repo) merged over the
  // bundled local maps: a story that exists only in the content repo
  // gets mixed mode, and bundled stories keep their local segments /
  // dictionaries as fallback (e.g. dosage-1 short recordings).
  const bundle = story.mixed;
  const mixed = bundle?.story ?? MIXED_STORIES[story.slug];
  const characters = bundle
    ? { ...CHARACTERS, ...bundle.characters }
    : CHARACTERS;
  const concepts = bundle
    ? [
        ...CONCEPTS.filter(
          (concept) => !bundle.concepts.some((c) => c.id === concept.id),
        ),
        ...bundle.concepts,
      ]
    : CONCEPTS;
  const { uiLang, t } = useUiLang();
  const isRead = useReadStatus(story.slug);
  const [prefs, updatePrefs] = useMixedPrefs(initialBase, initialTarget, onPairChange);
  const { base, target, dosage } = prefs;
  const translit = prefs.translit ?? dosage <= 2;
  const [pageIndex, setPageIndex] = useState(-1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [playingLine, setPlayingLine] = useState<number | null>(null);
  const [playingPage, setPlayingPage] = useState<number | null>(null);
  const [currentWord, setCurrentWord] = useState(-1);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [narrationRate] = useNarrationRate();
  const narrationRateRef = useRef(narrationRate);
  useEffect(() => {
    narrationRateRef.current = narrationRate;
  }, [narrationRate]);
  const [autoAdvance] = useAutoAdvance();
  const autoAdvanceRef = useRef(autoAdvance);
  useEffect(() => {
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);
  const [bookView] = useBookView();
  // Load every illustration up front (idle, low priority) so page
  // turns never wait; sizes match what the reader displays.
  usePreloadImages([story.coverImage], "(max-width: 640px) 100vw, 768px");
  usePreloadImages(
    mixed?.pages.map((pg) => pg.image) ?? [],
    bookView
      ? "(max-width: 640px) 50vw, 512px"
      : "(max-width: 640px) 100vw, 768px",
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tokenRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const touchX = useRef<number | null>(null);

  // Single-playback guard + guaranteed silence on unmount/exit.
  const narrationGuard = useNarrationGuard();

  function stopAudio() {
    narrationGuard.release();
    tokenRef.current += 1;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
    setProgress(0);
    setPlayingLine(null);
    setPlayingPage(null);
    setCurrentWord(-1);
  }

  useEffect(() => {
    narrationGuard.registerStop(stopAudio);
  });

  function segmentFor(line: RenderedLine): MixedSegment | undefined {
    const key = line.isShort ? `${line.lineId}-short` : line.lineId;
    return (
      bundle?.segments[key]?.[line.lang] ??
      bundle?.segments[line.lineId]?.[line.lang] ??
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
    totalLines = 1,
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
            if (audio.duration > 0) {
              setProgress(
                Math.min(1, (lineIndex + audio.currentTime / audio.duration) / totalLines),
              );
            }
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
    narrationGuard.claim();
    const token = tokenRef.current;
    setSpeaking(true);
    let index = startIndex;
    for (;;) {
      setPlayingPage(index);
      const pageLines = composePage(mixed.pages[index], base, target, dosage, characters);
      for (let i = 0; i < pageLines.length; i++) {
        if (tokenRef.current !== token) return;
        setCurrentWord(-1);
        setProgress(i / pageLines.length);
        await playSegment(
          segmentFor(pageLines[i]),
          pageLines[i],
          i,
          narrationRateRef.current,
          token,
          pageLines.length,
        );
      }
      if (tokenRef.current !== token) return;
      const next = nextUnitIndex(index, mixed.pages.length, autoAdvanceRef.current);
      if (next === null) break;
      index = next;
      setPageIndex(index);
    }
    if (tokenRef.current === token) stopAudio();
  }

  function playPage(index: number = pageIndex) {
    if (speaking && playingPage === index) {
      // Pause / resume the page narration in place.
      if (paused) {
        narrationGuard.claim();
        void audioRef.current?.play();
        if ("speechSynthesis" in window) window.speechSynthesis.resume();
        setPaused(false);
      } else {
        audioRef.current?.pause();
        if ("speechSynthesis" in window) window.speechSynthesis.pause();
        setPaused(true);
      }
      return;
    }
    if (index >= 0) {
      setPageIndex(index);
      void playFromPage(index);
    }
  }

  /** Tap a target-language word: hear its line again, slowly. No translation. */
  async function replayLineSlow(lines: RenderedLine[], lineIndex: number) {
    stopAudio();
    narrationGuard.claim();
    const token = tokenRef.current;
    setSpeaking(true);
    await playSegment(segmentFor(lines[lineIndex]), lines[lineIndex], lineIndex, 0.65, token);
    if (tokenRef.current === token) stopAudio();
  }

  async function playConcept(conceptId: string) {
    stopAudio();
    narrationGuard.claim();
    const token = tokenRef.current;
    const segment = CONCEPT_AUDIO[conceptId]?.[target];
    const concept = conceptById(conceptId, concepts);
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

  const isLastPage = pageIndex === mixed.pages.length - 1;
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

  function renderLine(
    line: RenderedLine,
    lineIndex: number,
    pageIdx: number,
    pageLines: RenderedLine[],
    compact: boolean,
  ) {
    const tokens = line.text.split(/\s+/).filter(Boolean);
    const speakerName =
      line.speaker === "narrator"
        ? t.narrator
        : (characters[line.speaker]?.names[line.lang] ?? line.speaker);
    return (
      <div key={line.lineId} className="space-y-1">
        <p className="text-xs font-semibold tracking-wide text-stone-400">
          {speakerName}
        </p>
        <p
          dir={isRtlStory(line.lang) ? "rtl" : "ltr"}
          lang={STORY_SPEECH_LANG[line.lang]}
          className={`${compact ? "text-base sm:text-xl" : "text-2xl"} leading-relaxed font-medium text-stone-800 ${
            isRtlStory(line.lang) ? "text-right" : "text-left"
          }`}
        >
          {tokens.map((token, i) => {
            const isCurrent =
              playingPage === pageIdx &&
              playingLine === lineIndex &&
              i === currentWord;
            const conceptId = line.isTarget
              ? conceptForToken(token, line.lang, line.concepts, concepts)
              : undefined;
            const translitText =
              line.isTarget && showTranslit
                ? transliterationFor(token, base, target, bundle?.transliteration)
                : undefined;
            const word = (
              <span
                className={[
                  isCurrent
                    ? "rounded bg-amber-200 text-stone-900 shadow-[0_0_0_3px_rgb(253,230,138)]"
                    : "",
                  conceptId ? "font-bold text-teal-700 underline decoration-dotted underline-offset-4" : "",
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
                    onClick={() => {
                      setPageIndex(pageIdx);
                      void replayLineSlow(pageLines, lineIndex);
                    }}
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
          <BookSelect
            accent="teal"
            value={base}
            onChange={(e) => changePair("base", e.target.value as StoryLang)}
          >
            {PAIR_LANGS.map((lang) => (
              <option key={lang} value={lang}>
                {STORY_LANG_LABELS[lang]}
              </option>
            ))}
          </BookSelect>
        </label>
        <label className="space-y-1 text-sm font-semibold text-stone-700">
          <span className="block">{t.imLearning}</span>
          <BookSelect
            accent="teal"
            value={target}
            onChange={(e) => changePair("target", e.target.value as StoryLang)}
          >
            {PAIR_LANGS.map((lang) => (
              <option key={lang} value={lang}>
                {STORY_LANG_LABELS[lang]}
              </option>
            ))}
          </BookSelect>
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

      <p className="text-xs text-stone-500">{t.tapWordHint}</p>
    </section>
  );

  const wordsLearned = (
    <section aria-label={t.wordsLearned} className="space-y-4">
      <h2 className="text-2xl font-bold text-stone-800">{t.wordsLearned}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {mixed.concepts.map((conceptId) => {
          const concept = conceptById(conceptId, concepts);
          if (!concept) return null;
          const firstPage = mixed.pages.find((p) =>
            p.lines.some((l) => l.concepts.includes(conceptId)),
          );
          const form = concept.forms[target];
          const translitText = showTranslit
            ? form
                .split(/\s+/)
                .map((tok) => transliterationFor(tok, base, target, bundle?.transliteration))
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

  /**
   * Known → target pair, always visible above the reader as two
   * labelled selections (dosage/transliteration stay in the
   * settings sheet, mirroring this state).
   */
  const settingsBar = (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <LanguageSelect
          fill
          label={t.iKnow}
          accent="teal"
          options={PAIR_LANGS.map((option) => ({
            value: option,
            label: STORY_LANG_LABELS[option],
          }))}
          value={base}
          onChange={(option) => changePair("base", option)}
        />
        <LanguageSelect
          fill
          label={t.imLearning}
          accent="teal"
          options={PAIR_LANGS.map((option) => ({
            value: option,
            label: STORY_LANG_LABELS[option],
          }))}
          value={target}
          onChange={(option) => changePair("target", option)}
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex min-h-11 items-center rounded-lg bg-teal-50 px-4 py-2 font-semibold text-teal-900 shadow-inner ring-1 ring-inset ring-teal-200">
          {t.dosageLabels[dosage - 1]}
        </span>
        <button
          type="button"
          onClick={() => { stopAudio(); onExit(); }}
          className="min-h-11 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-teal-900 shadow-sm ring-1 ring-teal-200 transition hover:bg-teal-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          {t.mixedExit}
        </button>
      </div>
    </div>
  );

  const totalPages = mixed.pages.length;
  const visiblePages = bookView
    ? spreadPages(pageIndex, totalPages)
    : [pageIndex];
  const atEnd = isLastPage;

  /** One page (cover when index is -1): illustration + lines + listen. */
  function renderPage(index: number, part: PagePart) {
    const compact = part === "illustration";
    const pg = index >= 0 ? mixed.pages[index] : undefined;
    const pageLines = pg ? composePage(pg, base, target, dosage, characters) : [];
    const isPlayingThis = speaking && playingPage === index;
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
                  void playFromPage(0);
                },
                onKeyDown: (event: React.KeyboardEvent) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setPageIndex(0);
                    void playFromPage(0);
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
                ? fill(t.coverAlt, { title: story.titles[questionLang] })
                : fill(t.pageAlt, {
                    page: index + 1,
                    title: story.titles[questionLang],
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
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-teal-600/90 text-4xl text-white shadow-lg ring-4 ring-white/70 transition hover:scale-105">
                ▶
              </span>
            </span>
          )}
        </div>
    );
    const textBlock = (
        <div
          className={`space-y-5 pb-2 ${compact ? "p-3 sm:p-5" : "p-5 sm:p-7"}`}
        >
          {pg === undefined ? (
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
              <div className={`${compact ? "min-h-24" : "min-h-32"} space-y-4`}>
                {pageLines.map((line, i) =>
                  renderLine(line, i, index, pageLines, compact),
                )}
              </div>
              <ListenButton
                tone="teal"
                compact={compact}
                state={
                  isPlayingThis ? (paused ? "paused" : "playing") : "idle"
                }
                progress={isPlayingThis ? progress : 0}
                onToggle={() => playPage(index)}
                onRestart={() => {
                  setPageIndex(index);
                  void playFromPage(index);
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
          rtl={isRtlStory(base)}
        >
          <BookSpread
            bookView={bookView}
            rtl={isRtlStory(base)}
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
          rtl={isRtlStory(base)}
          onGo={goTo}
        />
        </div>
        <ReaderProgress
          pageIndex={pageIndex}
          totalPages={totalPages}
          visiblePages={visiblePages}
          thumbnails={[story.coverImage, ...mixed.pages.map((pg) => pg.image)]}
          onGo={goTo}
        />
      </section>

      {atEnd && (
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
