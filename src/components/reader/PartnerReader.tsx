"use client";

import Link from "next/link";
import { PartnerImage } from "@/components/PartnerImage";
import { useEffect, useRef, useState } from "react";
import { ModerationGuard } from "@/components/ModerationGuard";
import { PageFlip } from "@/components/reader/PageFlip";
import { BookSpread, type PagePart } from "@/components/reader/BookSpread";
import { EdgeTurn, ReaderProgress } from "@/components/reader/ReaderNav";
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
import { useAutoAdvance, useBookView } from "@/components/Settings";
import { usePartnerFeedback } from "@/components/usePartnerPrefs";
import { rememberLastRead } from "@/components/useLastRead";
import { trackActivity } from "@/components/useLearnedPrefs";
import { fill } from "@/lib/i18n/dict";
import { partnerKey } from "@/lib/moderation";
import { useUiLang } from "@/lib/i18n/UiLang";
import {
  resolveWordTimings,
  type PartnerBookContent,
  type PartnerWordTiming,
} from "@/lib/partner-book";
import { applyFeedback, type PartnerBook } from "@/lib/partner-ranking";
import { isRtl } from "@/lib/types";

/**
 * In-site reader for a partner story. Content was fetched live from the
 * partner (see src/lib/partner-book.ts) and illustrations are served
 * from the source through the Next image optimizer (runtime cache only,
 * caching explicitly allowed — no files copied into this repo). Credits
 * and a link to the original book page are always visible.
 */
export function PartnerReader({ book }: { book: PartnerBookContent }) {
  const { uiLang, t } = useUiLang();
  const [autoAdvance] = useAutoAdvance();
  const [bookView] = useBookView();
  // Load every illustration up front (idle, low priority, same
  // optimizer URLs as displayed) so page turns never wait.
  usePreloadImages([book.coverUrl], "(max-width: 768px) 100vw, 768px");
  usePreloadImages(
    book.pages.map((pg) => pg.imageUrl),
    bookView
      ? "(max-width: 768px) 50vw, 512px"
      : "(max-width: 768px) 100vw, 768px",
  );
  const [feedback, setFeedback] = usePartnerFeedback();
  // -1 is the cover; 0..pages.length-1 are the story pages.
  const [pageIndex, setPageIndex] = useState(-1);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [narrationRate] = useNarrationRate();
  const narrationRateRef = useRef(narrationRate);
  useEffect(() => {
    narrationRateRef.current = narrationRate;
    if (audioRef.current) audioRef.current.playbackRate = narrationRate;
  }, [narrationRate]);
  const [currentWord, setCurrentWord] = useState(-1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tokenRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const touchX = useRef<number | null>(null);
  const autoAdvanceRef = useRef(autoAdvance);
  useEffect(() => {
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);

  const isLastPage = pageIndex === book.pages.length - 1;
  const isFavorite = feedback.favorites.includes(book.slug);

  const feedbackBook: PartnerBook = {
    slug: book.slug,
    title: book.title,
    url: book.sourceUrl,
    author: book.author,
    illustrator: book.illustrator,
    ages: book.ages,
    minutes: book.minutes,
    categories: book.categories,
    themes: book.themes,
    collections: [],
    isNew: false,
    hasAudio: book.hasAudio,
  };

  // Single-playback guard + guaranteed silence on unmount/exit.
  const narrationGuard = useNarrationGuard();

  function stopAudio() {
    narrationGuard.release();
    // Invalidate pending finish/auto-advance callbacks: cancelling TTS
    // fires onerror/onend, which must not resurrect narration (and
    // auto-advance to the next page) after the reader is gone.
    tokenRef.current += 1;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
    setProgress(0);
    setCurrentWord(-1);
  }

  useEffect(() => {
    narrationGuard.registerStop(stopAudio);
  });

  /** Pause / resume the current page narration in place. */
  function togglePause() {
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
  }

  useEffect(() => {
    rememberLastRead("partner", book.slug);
    trackActivity({
      kind: "open",
      source: "partner",
      slug: book.slug,
      topics: [...book.categories, ...book.themes],
      ageGroup: book.ages[0],
      minutes: book.minutes,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.slug]);

  function playPage(index: number) {
    const target = book.pages[index];
    if (!target) return;
    stopAudio();
    narrationGuard.claim();
    const token = tokenRef.current;
    setPageIndex(index);
    setSpeaking(true);

    const finish = () => {
      if (tokenRef.current !== token) return;
      setSpeaking(false);
      setPaused(false);
      setProgress(0);
      setCurrentWord(-1);
      if (autoAdvanceRef.current && index < book.pages.length - 1) {
        playPage(index + 1);
      }
    };

    const playAudioUrl = (url: string) => {
      const audio = new Audio(url);
      audio.playbackRate = narrationRateRef.current;
      audioRef.current = audio;
      // Source timings when they align; otherwise estimate from the
      // audio duration (many partner books ship empty wordTimings).
      let timings: PartnerWordTiming[] = resolveWordTimings(
        target.textNikud ?? target.text,
        target.wordTimings,
        0,
      );
      audio.onloadedmetadata = () => {
        timings = resolveWordTimings(
          target.textNikud ?? target.text,
          target.wordTimings,
          audio.duration,
        );
      };
      const tick = () => {
        if (audioRef.current !== audio) return;
        if (audio.duration > 0) {
          setProgress(audio.currentTime / audio.duration);
        }
        if (timings) {
          const now = audio.currentTime;
          const word = timings.findIndex(
            (timing) => now >= timing.start && now < timing.end,
          );
          setCurrentWord(word);
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      audio.onended = finish;
      audio.onerror = finish;
      audio
        .play()
        .then(() => {
          if (tokenRef.current === token) {
            rafRef.current = requestAnimationFrame(tick);
          }
        })
        .catch(finish);
    };

    if (target.audioUrl) {
      playAudioUrl(target.audioUrl);
      return;
    }

    // No narration at the source: Google Gemini narrator voice via
    // /api/tts when configured; browser TTS fallback otherwise.
    const speakBrowser = () => {
    // with word highlighting from boundary events when available and
    // an estimated timer otherwise.
    if ("speechSynthesis" in window) {
      const text = target.textNikud ?? target.text;
      const words = text.split(/\s+/).filter(Boolean);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "he-IL";
      utterance.rate = 0.9 * narrationRateRef.current;
      let boundarySeen = false;
      const startedAt = performance.now();
      const estimated = resolveWordTimings(
        text,
        target.wordTimings,
        Math.max(words.length * 0.45, 1),
      );
      const tick = () => {
        if (boundarySeen || tokenRef.current !== token) return;
        const now = (performance.now() - startedAt) / 1000;
        setProgress(
          Math.min(1, now / Math.max(words.length * 0.45, 1)),
        );
        const word = estimated.findIndex(
          (timing) => now >= timing.start && now < timing.end,
        );
        setCurrentWord(word);
        rafRef.current = requestAnimationFrame(tick);
      };
      utterance.onboundary = (event) => {
        if (typeof event.charIndex !== "number") return;
        boundarySeen = true;
        const upto = text.slice(0, event.charIndex);
        setCurrentWord(upto.split(/\s+/).filter(Boolean).length);
      };
      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.speak(utterance);
      rafRef.current = requestAnimationFrame(tick);
    } else {
      setSpeaking(false);
    }
    };

    fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: target.textNikud ?? target.text }),
    })
      .then(async (res) => {
        if (tokenRef.current !== token) return;
        if (!res.ok) throw new Error("tts unavailable");
        const blob = await res.blob();
        if (tokenRef.current !== token) return;
        playAudioUrl(URL.createObjectURL(blob));
      })
      .catch(() => {
        if (tokenRef.current === token) speakBrowser();
      });
  }

  function goTo(index: number) {
    const clamped = Math.max(-1, Math.min(book.pages.length - 1, index));
    if (clamped === pageIndex) return;
    const wasSpeaking = speaking;
    stopAudio();
    setPageIndex(clamped);
    if (clamped === book.pages.length - 1) {
      setFeedback(applyFeedback(feedback, feedbackBook, "read"));
      trackActivity({
        kind: "finish",
        source: "partner",
        slug: book.slug,
        topics: [...book.categories, ...book.themes],
        ageGroup: book.ages[0],
        minutes: book.minutes,
      });
    }
    if (wasSpeaking && clamped >= 0) playPage(clamped);
  }

  function renderText(index: number) {
    const pg = book.pages[index];
    if (!pg) return null;
    const text = pg.textNikud ?? pg.text;
    if (!speaking || currentWord < 0 || index !== pageIndex) return text;
    const words = text.split(/(\s+)/);
    const wordIndexes = words
      .map((part, i) => (part.trim() ? i : -1))
      .filter((i) => i >= 0);
    if (currentWord >= wordIndexes.length) return text;
    // Background-only highlight (no bold, no padding) so the text
    // never shifts while the current word moves.
    return words.map((part, i) =>
      wordIndexes[currentWord] === i ? (
        <span
          key={i}
          className="rounded bg-amber-200 shadow-[0_0_0_3px_rgb(253,230,138)]"
        >
          {part}
        </span>
      ) : (
        <span key={i}>{part}</span>
      ),
    );
  }

  const totalPages = book.pages.length;
  const visiblePages = bookView
    ? spreadPages(pageIndex, totalPages)
    : [pageIndex];
  const atEnd = isLastPage;

  /** One page (cover when index is -1): illustration + text + listen. */
  function renderPage(index: number, part: PagePart) {
    const compact = part === "illustration";
    const pg = index >= 0 ? book.pages[index] : undefined;
    const imageSrc = pg === undefined ? book.coverUrl : pg.imageUrl;
    const isPlayingThis = speaking && index === pageIndex;
    const illustration = (
        <div
          className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-amber-50 ${pg === undefined ? "cursor-pointer" : ""}`}
          {...(pg === undefined
            ? {
                role: "button",
                tabIndex: 0,
                "aria-label": t.listen,
                onClick: () => playPage(0),
                onKeyDown: (event: React.KeyboardEvent) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    playPage(0);
                  }
                },
              }
            : {})}
        >
          {imageSrc ? (
            <PartnerImage
              key={imageSrc}
              src={imageSrc}
              alt={
                pg
                  ? (pg.imageAlt ??
                    fill(t.pageAlt, {
                      page: index + 1,
                      title: book.title,
                    }))
                  : fill(t.coverAlt, { title: book.title })
              }
              sizes={
                compact
                  ? "(max-width: 768px) 50vw, 512px"
                  : "(max-width: 768px) 100vw, 768px"
              }
              priority={pg === undefined}
              className="object-contain"
              fallback={
                <span aria-hidden="true" className="text-7xl">
                  📖
                </span>
              }
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-amber-100 to-orange-50"
            >
              <span className="text-7xl">📖</span>
              {pg !== undefined && (
                <span className="text-sm font-medium text-amber-800/70">
                  {fill(t.pageOf, {
                    page: index + 1,
                    total: totalPages,
                  })}
                </span>
              )}
            </div>
          )}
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
              <h1
                dir="rtl"
                lang="he-IL"
                className="text-3xl font-extrabold text-stone-800"
              >
                {book.title}
              </h1>
              {creditParts.length > 0 && (
                <p className="text-sm text-stone-500">
                  {creditParts.join(" · ")}
                </p>
              )}
              <p className="text-xs text-stone-400">{t.sourceCredit}</p>
            </div>
          ) : (
            <>
              <p
                dir="rtl"
                lang="he-IL"
                className={`text-right leading-relaxed font-medium whitespace-pre-line text-stone-800 ${
                  compact
                    ? "min-h-14 text-base sm:text-xl"
                    : "min-h-20 text-2xl"
                }`}
              >
                {renderText(index)}
              </p>
              <ListenButton
                compact={compact}
                state={
                  isPlayingThis ? (paused ? "paused" : "playing") : "idle"
                }
                progress={isPlayingThis ? progress : 0}
                onToggle={() =>
                  isPlayingThis ? togglePause() : playPage(index)
                }
                onRestart={() => playPage(index)}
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

  const creditParts = [
    book.author && fill(t.creditsAuthor, { name: book.author }),
    book.illustrator &&
      book.illustrator !== book.author &&
      fill(t.creditsIllustrator, { name: book.illustrator }),
    book.translator && fill(t.creditsTranslator, { name: book.translator }),
  ].filter(Boolean);

  return (
    <ModerationGuard moderationKey={partnerKey(book.slug)}>
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/#library"
          className="text-sm font-semibold text-amber-700 hover:underline"
        >
          {isRtl(uiLang) ? "→" : "←"} {t.backToLibrary}
        </Link>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
          {t.sourceTitle}
        </span>
      </div>

      <section
        aria-label={book.title}
        className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-amber-100"
        onTouchStart={(event) => {
          touchX.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (touchX.current === null) return;
          const delta = event.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(delta) < 48) return;
          // Story text is Hebrew (RTL): swipe right = next page.
          goTo(
            delta > 0
              ? nextPageIndex(pageIndex, totalPages, bookView)
              : prevPageIndex(pageIndex, totalPages, bookView),
          );
        }}
      >
        <div className="relative @container">
        <PageFlip
          key={bookView ? "book" : "single"}
          pageKey={bookView ? spreadKey(pageIndex) : pageIndex}
          rtl
        >
          <BookSpread
            bookView={bookView}
            rtl
            pages={
              bookView
                ? spreadPages(pageIndex, book.pages.length)
                : [pageIndex]
            }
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
          rtl={true}
          onGo={goTo}
        />
        </div>
        <ReaderProgress
          pageIndex={pageIndex}
          totalPages={totalPages}
          visiblePages={visiblePages}
          thumbnails={[book.coverUrl ?? undefined, ...book.pages.map((pg) => pg.imageUrl ?? undefined)]}
          onGo={goTo}
        />
      </section>

      {atEnd && book.questions.length > 0 && (
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-amber-100 sm:p-7">
          <h2 className="mb-3 text-xl font-bold">{t.partnerDiscussion}</h2>
          <ol
            dir="rtl"
            lang="he-IL"
            className="list-decimal space-y-2 ps-5 text-right text-stone-700"
          >
            {book.questions.map((question, i) => (
              <li key={i}>{question}</li>
            ))}
          </ol>
        </section>
      )}

      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-amber-100 sm:p-7">
        <h2 className="mb-2 text-lg font-bold">{t.partnerCredits}</h2>
        {creditParts.length > 0 && (
          <p className="text-sm text-stone-600">{creditParts.join(" · ")}</p>
        )}
        {book.attribution && (
          <p dir="auto" className="mt-1 text-xs text-stone-500">
            {book.attribution}
          </p>
        )}
        {book.license && (
          <p className="mt-1 text-xs text-stone-500">{book.license}</p>
        )}
        <p className="mt-1 text-sm text-stone-500">{t.sourceCredit}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a
            href={book.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-900 transition hover:bg-amber-200"
          >
            {t.sourceRead}
          </a>
          <button
            type="button"
            aria-label={t.partnerFavorite}
            aria-pressed={isFavorite}
            onClick={() =>
              setFeedback(applyFeedback(feedback, feedbackBook, "favorite"))
            }
            className={`rounded-full px-3 py-2 text-sm ring-1 transition ${
              isFavorite
                ? "bg-rose-100 ring-rose-300"
                : "bg-white ring-amber-200 hover:bg-amber-100"
            }`}
          >
            {isFavorite ? "❤️" : "🤍"} {t.partnerFavorite}
          </button>
        </div>
      </section>
    </div>
    </ModerationGuard>
  );
}
