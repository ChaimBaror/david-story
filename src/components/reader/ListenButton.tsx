"use client";

import { useUiLang } from "@/lib/i18n/UiLang";
import { useNarrationRate } from "./useNarrationRate";

/**
 * The narration control for every reader (replaces the old small
 * "🔊 האזנה" pill): a large round play/pause button with a clear
 * label, animated equalizer + page progress while playing, a restart
 * button once narration is active, and a 1× / 0.75× speed toggle.
 * Sits under the page text, thumb-sized on mobile.
 */

export type ListenState = "idle" | "loading" | "playing" | "paused";

interface ListenButtonProps {
  state: ListenState;
  /** Page narration progress 0..1 (playing/paused only). */
  progress?: number;
  /** Play when idle/paused, pause when playing. */
  onToggle: () => void;
  /** Restart this page from the beginning (shown while active). */
  onRestart?: () => void;
  /** Amber (own/partner) or teal (mixed). */
  tone?: "amber" | "teal";
  /** Smaller variant for book-view spreads. */
  compact?: boolean;
}

export function ListenButton({
  state,
  progress = 0,
  onToggle,
  onRestart,
  tone = "amber",
  compact = false,
}: ListenButtonProps) {
  const { t } = useUiLang();
  const [rate, setRate] = useNarrationRate();
  const active = state === "playing" || state === "paused";
  const label =
    state === "loading"
      ? t.loading
      : state === "playing"
        ? t.pause
        : t.listen;
  const circle = compact ? "h-12 w-12 text-xl" : "h-14 w-14 text-2xl";
  const accent =
    tone === "teal"
      ? "bg-teal-600 hover:bg-teal-700"
      : "bg-amber-500 hover:bg-amber-600";
  const barColor = tone === "teal" ? "bg-teal-500" : "bg-amber-500";

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={onToggle}
        aria-label={t.listenPage}
        aria-pressed={state === "playing"}
        className={`group relative flex items-center gap-3 overflow-hidden rounded-full py-1.5 ps-1.5 pe-5 font-bold text-white shadow-md transition active:scale-[0.98] ${accent} ${
          compact ? "text-base" : "text-lg"
        }`}
      >
        <span
          aria-hidden="true"
          className={`flex shrink-0 items-center justify-center rounded-full bg-white/25 ring-2 ring-white/60 transition group-hover:scale-105 ${circle} ${
            state === "playing" ? "animate-pulse" : ""
          }`}
        >
          {state === "loading" ? "⏳" : state === "playing" ? "⏸" : "▶"}
        </span>
        <span className="flex flex-col items-start leading-tight">
          <span>{label}</span>
          {active && (
            <span
              aria-hidden="true"
              className="mt-1 flex h-3 items-end gap-[3px]"
            >
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`w-[3px] rounded-full bg-white ${
                    state === "playing" ? "eq-bar" : ""
                  }`}
                  style={{ height: `${6 + (i % 3) * 3}px` }}
                />
              ))}
            </span>
          )}
        </span>
        {active && (
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1 bg-white/30"
          >
            <span
              className="block h-full bg-white transition-[width] duration-150"
              style={{ width: `${Math.round(Math.min(1, Math.max(0, progress)) * 100)}%` }}
            />
          </span>
        )}
      </button>

      {active && onRestart && (
        <button
          type="button"
          onClick={onRestart}
          aria-label={t.restartNarration}
          title={t.restartNarration}
          className={`flex items-center justify-center rounded-full bg-white font-bold text-stone-700 shadow-sm ring-1 ring-amber-200 transition hover:bg-amber-100 active:scale-95 ${
            compact ? "h-11 w-11 text-lg" : "h-12 w-12 text-xl"
          }`}
        >
          <span aria-hidden="true">⟲</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => setRate(rate === 1 ? 0.75 : 1)}
        aria-label={`${t.narrationSpeed}: ${rate}×`}
        aria-pressed={rate === 0.75}
        title={t.narrationSpeed}
        className={`rounded-full px-3 font-bold shadow-sm ring-1 transition active:scale-95 ${
          compact ? "h-11 text-sm" : "h-12 text-base"
        } ${
          rate === 0.75
            ? `${barColor} text-white ring-transparent`
            : "bg-white text-stone-700 ring-amber-200 hover:bg-amber-100"
        }`}
      >
        {rate}×
      </button>
    </div>
  );
}
