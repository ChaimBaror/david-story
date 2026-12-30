"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { LanguageSelect } from "@/components/reader/LanguageSelect";
import { ListenButton, type ListenState } from "@/components/reader/ListenButton";
import { useNarrationGuard } from "@/components/reader/useNarrationGuard";
import { useNarrationRate } from "@/components/reader/useNarrationRate";
import { usePreloadImages } from "@/components/reader/usePreloadImages";
import { setReadStatus, useReadStatus } from "@/components/useReadStatus";
import { rememberLastRead } from "@/components/useLastRead";
import { trackActivity } from "@/components/useLearnedPrefs";
import { useStoryLang } from "@/components/useStoryLang";
import { fill } from "@/lib/i18n/dict";
import { useUiLang } from "@/lib/i18n/UiLang";
import {
  LANG_LABELS,
  SPEECH_LANG,
  isRtl,
  type ComicBubble,
  type ComicPanel,
  type Lang,
  type Story,
} from "@/lib/types";

interface ComicReaderProps {
  story: Story;
  native: Lang;
  target: Lang;
}

const SWITCHER_LANGS: Lang[] = ["he", "en", "es", "fr"];

/** One spoken unit: a panel caption (bubble -1) or one speech bubble. */
interface SpeakUnit {
  panel: number;
  bubble: number;
  text: string;
}

function panelUnits(panel: ComicPanel, panelIndex: number, lang: Lang): SpeakUnit[] {
  const units: SpeakUnit[] = [];
  if (panel.caption) {
    units.push({ panel: panelIndex, bubble: -1, text: panel.caption[lang] });
  }
  panel.bubbles.forEach((bubble, i) => {
    units.push({ panel: panelIndex, bubble: i, text: bubble.text[lang] });
  });
  return units;
}

/**
 * Kids' comic reader: panels with speech bubbles and caption bars.
 * Desktop shows the whole page as a two-column grid (reading order
 * follows the story language, so Hebrew panels flow right-to-left);
 * mobile shows one panel at a time with swipe / edge taps / dots.
 * Narration is browser TTS per caption/bubble, highlighting the panel
 * and bubble being read, auto-advancing through the comic; tapping a
 * panel hears just that panel. Wired into the global single-playback
 * guard, so leaving the story silences it like every other reader.
 */
export function ComicReader({ story, target }: ComicReaderProps) {
  const { t } = useUiLang();
  const [lang, setLang] = useStoryLang(target);
  const panels = story.panels;
  const [active, setActive] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [listenState, setListenState] = useState<ListenState>("idle");
  const [speakingUnit, setSpeakingUnit] = useState<SpeakUnit | null>(null);
  const [progress, setProgress] = useState(0);
  const [rate] = useNarrationRate();
  const rateRef = useRef(rate);
  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);
  const tokenRef = useRef(0);
  const touchX = useRef<number | null>(null);
  const panelRefs = useRef<Array<HTMLElement | null>>([]);
  const isRead = useReadStatus(story.slug);
  const { claim, release, registerStop } = useNarrationGuard();
  const rtl = isRtl(lang);

  usePreloadImages(
    [story.coverImage, ...panels.map((p) => p.image)],
    "(max-width: 768px) 100vw, 512px",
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

  const stop = useCallback(() => {
    tokenRef.current += 1;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setListenState("idle");
    setSpeakingUnit(null);
    setProgress(0);
    release();
  }, [release]);

  useEffect(() => {
    registerStop(stop);
  }, [registerStop, stop]);

  // Switching story language stops narration (same page stays).
  const firstLang = useRef(lang);
  useEffect(() => {
    if (firstLang.current !== lang) {
      firstLang.current = lang;
      stop();
    }
  }, [lang, stop]);

  const speakUnits = useCallback(
    (units: SpeakUnit[]) => {
      if (!("speechSynthesis" in window) || units.length === 0) return;
      claim();
      const token = ++tokenRef.current;
      window.speechSynthesis.cancel();
      setListenState("playing");
      let index = 0;
      const speakNext = () => {
        if (tokenRef.current !== token) return;
        if (index >= units.length) {
          setListenState("idle");
          setSpeakingUnit(null);
          setProgress(0);
          release();
          if (units[units.length - 1].panel === panels.length - 1) {
            setReadStatus(story.slug, true);
            trackActivity({
              kind: "finish",
              source: "own",
              slug: story.slug,
              topics: [...story.topics, ...story.values],
              ageGroup: story.ageGroup,
              minutes: story.minutes,
            });
          }
          return;
        }
        const unit = units[index];
        setSpeakingUnit(unit);
        setActive(unit.panel);
        setProgress(index / units.length);
        panelRefs.current[unit.panel]?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
        const utterance = new SpeechSynthesisUtterance(unit.text);
        utterance.lang = SPEECH_LANG[lang];
        utterance.rate = rateRef.current * 0.95;
        utterance.onend = () => {
          index += 1;
          speakNext();
        };
        utterance.onerror = () => {
          if (tokenRef.current !== token) return;
          index += 1;
          speakNext();
        };
        window.speechSynthesis.speak(utterance);
      };
      speakNext();
    },
    [claim, lang, panels.length, release, story],
  );

  const playAll = useCallback(() => {
    const units = panels.flatMap((panel, i) =>
      i >= active ? panelUnits(panel, i, lang) : [],
    );
    speakUnits(units);
  }, [active, lang, panels, speakUnits]);

  const toggleListen = () => {
    if (listenState === "playing") {
      window.speechSynthesis.pause();
      setListenState("paused");
    } else if (listenState === "paused") {
      claim();
      window.speechSynthesis.resume();
      setListenState("playing");
    } else {
      playAll();
    }
  };

  const goTo = (index: number) => {
    const clamped = Math.max(0, Math.min(panels.length - 1, index));
    setActive(clamped);
    if (clamped === panels.length - 1) setReadStatus(story.slug, true);
  };

  const onTouchEnd = (clientX: number) => {
    if (touchX.current === null) return;
    const dx = clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 42) return;
    // Swipe toward the reading direction advances.
    const forward = rtl ? dx > 0 : dx < 0;
    goTo(active + (forward ? 1 : -1));
  };

  const answeredCount = story.questions.filter(
    (q) => answers[q.id] !== undefined,
  ).length;
  const correctCount = story.questions.filter(
    (q) => answers[q.id] === q.correctIndex,
  ).length;

  return (
    <div className="space-y-6">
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

      {story.coverImage && (
        <button
          type="button"
          onClick={() => {
            goTo(0);
            speakUnits(panels.flatMap((panel, i) => panelUnits(panel, i, lang)));
          }}
          aria-label={t.listenPage}
          className="group relative block w-full overflow-hidden rounded-[2rem] shadow-md ring-4 ring-stone-800/80 transition hover:shadow-lg"
        >
          <Image
            src={story.coverImage}
            alt={fill(t.coverAlt, { title: story.titles[lang] })}
            width={800}
            height={600}
            sizes="(max-width: 768px) 100vw, 768px"
            className="aspect-[4/3] w-full object-cover"
            priority
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-500/95 text-4xl text-white shadow-xl ring-4 ring-white/80 transition group-hover:scale-105">
              ▶
            </span>
          </span>
        </button>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ListenButton
          state={listenState}
          progress={progress}
          onToggle={toggleListen}
          onRestart={listenState !== "idle" ? playAll : undefined}
        />
        <p className="text-sm text-stone-500">{t.tapPanelHint}</p>
      </div>

      <div
        dir={rtl ? "rtl" : "ltr"}
        className="grid gap-4 md:grid-cols-2"
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => onTouchEnd(e.changedTouches[0].clientX)}
      >
        {panels.map((panel, panelIndex) => (
          <ComicPanelView
            key={panel.id}
            panel={panel}
            lang={lang}
            active={panelIndex === active}
            speakingBubble={
              speakingUnit?.panel === panelIndex ? speakingUnit.bubble : null
            }
            panelRef={(el) => {
              panelRefs.current[panelIndex] = el;
            }}
            onTap={() => {
              goTo(panelIndex);
              speakUnits(panelUnits(panel, panelIndex, lang));
            }}
          />
        ))}
      </div>

      {/* Mobile panel navigation: dots + position (grid shows all on md+). */}
      <div className="flex items-center justify-center gap-3 md:hidden">
        <button
          type="button"
          onClick={() => goTo(active - 1)}
          disabled={active === 0}
          aria-label={t.prev}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-sm ring-1 ring-amber-200 disabled:opacity-35"
        >
          {rtl ? "›" : "‹"}
        </button>
        <div className="flex items-center gap-1.5" aria-hidden>
          {panels.map((panel, i) => (
            <span
              key={panel.id}
              className={`h-2.5 rounded-full transition-all ${
                i === active ? "w-7 bg-amber-500" : "w-2.5 bg-stone-300"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => goTo(active + 1)}
          disabled={active === panels.length - 1}
          aria-label={t.next}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-sm ring-1 ring-amber-200 disabled:opacity-35"
        >
          {rtl ? "‹" : "›"}
        </button>
      </div>
      <p className="text-center text-sm text-stone-500 md:hidden">
        {fill(t.panelOf, { current: active + 1, total: panels.length })}
      </p>

      {story.questions.length > 0 && (
        <section aria-label={t.questions} className="space-y-4">
          <h2 className="text-2xl font-bold text-stone-800">
            {t.whatWeLearned}
          </h2>
          {story.questions.map((question) => {
            const chosen = answers[question.id];
            return (
              <div
                key={question.id}
                className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-100"
              >
                <p
                  dir={rtl ? "rtl" : "ltr"}
                  lang={SPEECH_LANG[lang]}
                  className={`text-lg font-semibold text-stone-800 ${
                    rtl ? "text-right" : "text-left"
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
                        dir={rtl ? "rtl" : "ltr"}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [question.id]: index,
                          }))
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
      )}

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
    </div>
  );
}

function bubbleText(bubble: ComicBubble, lang: Lang): string {
  return lang === "he" && bubble.textNikud ? bubble.textNikud : bubble.text[lang];
}

function ComicPanelView({
  panel,
  lang,
  active,
  speakingBubble,
  panelRef,
  onTap,
}: {
  panel: ComicPanel;
  lang: Lang;
  active: boolean;
  /** Bubble index being narrated (-1 = caption), null when silent. */
  speakingBubble: number | null;
  panelRef: (el: HTMLElement | null) => void;
  onTap: () => void;
}) {
  const rtl = isRtl(lang);
  const caption =
    lang === "he" && panel.captionNikud
      ? panel.captionNikud
      : panel.caption?.[lang];
  return (
    <figure
      ref={panelRef}
      onClick={onTap}
      role="button"
      tabIndex={0}
      aria-label={panel.bubbles.map((b) => b.text[lang]).join(" ")}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onTap();
        }
      }}
      className={`relative cursor-pointer overflow-hidden rounded-[1.4rem] bg-white shadow-sm ring-4 transition ${
        active ? "ring-amber-400" : "ring-stone-800/70"
      } ${active ? "block" : "hidden md:block"}`}
    >
      <Image
        src={panel.image}
        alt=""
        width={800}
        height={600}
        sizes="(max-width: 768px) 100vw, 512px"
        className="aspect-[4/3] w-full object-cover"
      />
      {panel.bubbles.map((bubble, i) => {
        const speaking = speakingBubble === i;
        const sideClass = bubble.side === "start" ? "start-2.5" : "end-2.5";
        const kindClass =
          bubble.kind === "thought"
            ? "rounded-full border-2 border-dashed border-stone-400 bg-white/95 italic"
            : bubble.kind === "shout"
              ? "-rotate-2 rounded-3xl bg-amber-300 font-extrabold ring-2 ring-stone-800"
              : "rounded-3xl bg-white ring-2 ring-stone-800";
        return (
          <span
            key={i}
            dir={rtl ? "rtl" : "ltr"}
            lang={SPEECH_LANG[lang]}
            className={`absolute top-2.5 ${sideClass} max-w-[64%] px-3.5 py-2 text-[15px] leading-snug font-semibold text-stone-900 shadow-md transition sm:text-base ${kindClass} ${
              speaking ? "scale-[1.04] ring-4 ring-amber-400" : ""
            }`}
          >
            {bubbleText(bubble, lang)}
            {bubble.kind === "speech" && (
              <span
                aria-hidden
                className={`absolute -bottom-2 h-4 w-4 rotate-45 bg-white ${
                  bubble.side === "start"
                    ? "start-7 border-b-2 border-e-2 border-stone-800"
                    : "end-7 border-b-2 border-s-2 border-stone-800"
                }`}
              />
            )}
          </span>
        );
      })}
      {caption && (
        <figcaption
          dir={rtl ? "rtl" : "ltr"}
          lang={SPEECH_LANG[lang]}
          className={`absolute inset-x-0 bottom-0 px-4 py-2 text-center text-[15px] font-bold sm:text-base ${
            speakingBubble === -1
              ? "bg-amber-400 text-stone-900"
              : "bg-stone-900/85 text-amber-50"
          }`}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
