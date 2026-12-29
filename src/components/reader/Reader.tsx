"use client";

import { useState } from "react";
import { setReadStatus, useReadStatus } from "@/components/useReadStatus";
import { sentenceSegments } from "@/components/reader/segments";
import {
  SPEECH_LANG,
  isRtl,
  type Lang,
  type Story,
  type WordGloss,
} from "@/lib/types";

interface ReaderProps {
  story: Story;
  native: Lang;
  target: Lang;
}

export function Reader({ story, native, target }: ReaderProps) {
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const [openGloss, setOpenGloss] = useState<WordGloss | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const isRead = useReadStatus(story.slug);

  function toggleReveal(sentenceId: string) {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(sentenceId)) {
        next.delete(sentenceId);
      } else {
        next.add(sentenceId);
      }
      return next;
    });
  }

  function speak(sentenceId: string, text: string) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANG[target];
    utterance.rate = 0.9;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(sentenceId);
    window.speechSynthesis.speak(utterance);
  }

  const answeredCount = Object.keys(answers).length;
  const correctCount = story.questions.filter(
    (q) => answers[q.id] === q.correctIndex,
  ).length;

  return (
    <div className="space-y-10">
      <section aria-label="הסיפור" className="space-y-4">
        {story.sentences.map((sentence) => (
          <div
            key={sentence.id}
            className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-100"
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => speak(sentence.id, sentence.text[target])}
                aria-label="השמע את המשפט"
                className={`mt-1 shrink-0 rounded-full px-3 py-1 text-sm font-medium transition ${
                  speakingId === sentence.id
                    ? "bg-amber-500 text-white"
                    : "bg-amber-100 text-amber-900 hover:bg-amber-200"
                }`}
              >
                🔊 האזנה
              </button>
              <p
                dir={isRtl(target) ? "rtl" : "ltr"}
                lang={SPEECH_LANG[target]}
                className={`flex-1 text-xl leading-relaxed text-stone-800 ${
                  isRtl(target) ? "text-right" : "text-left"
                }`}
              >
                {sentenceSegments(sentence, target).map((segment, i) =>
                  segment.kind === "text" ? (
                    <span key={i}>{segment.text}</span>
                  ) : (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setOpenGloss(segment.gloss)}
                      className="rounded bg-amber-100 px-0.5 font-semibold text-amber-900 underline decoration-amber-400 decoration-dotted underline-offset-4 hover:bg-amber-200"
                    >
                      {segment.text}
                    </button>
                  ),
                )}
              </p>
            </div>

            {native !== target && (
              <div className="mt-2">
                <button
                  type="button"
                  onClick={() => toggleReveal(sentence.id)}
                  className="text-sm font-medium text-amber-700 hover:underline"
                >
                  {revealed.has(sentence.id)
                    ? "הסתר תרגום"
                    : "הצג תרגום"}
                </button>
                {revealed.has(sentence.id) && (
                  <p
                    dir={isRtl(native) ? "rtl" : "ltr"}
                    lang={SPEECH_LANG[native]}
                    className={`mt-1 text-base text-stone-500 ${
                      isRtl(native) ? "text-right" : "text-left"
                    }`}
                  >
                    {sentence.text[native]}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </section>

      {openGloss && (
        <div
          role="dialog"
          aria-label="תרגום מילה"
          className="fixed inset-x-4 bottom-4 z-10 mx-auto max-w-md rounded-2xl bg-stone-900 p-4 text-white shadow-xl"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p
                dir={isRtl(target) ? "rtl" : "ltr"}
                className="text-lg font-bold"
              >
                {openGloss.forms[target]}
              </p>
              <p
                dir={isRtl(native) ? "rtl" : "ltr"}
                className="text-amber-200"
              >
                {openGloss.meaning[native]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpenGloss(null)}
              aria-label="סגור"
              className="rounded-full bg-white/10 px-2 py-1 text-sm hover:bg-white/20"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {story.questions.length > 0 && (
        <section aria-label="שאלות הבנה" className="space-y-4">
          <h2 className="text-2xl font-bold text-stone-800">שאלות הבנה</h2>
          {story.questions.map((question) => {
            const chosen = answers[question.id];
            return (
              <div
                key={question.id}
                className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-amber-100"
              >
                <p
                  dir={isRtl(target) ? "rtl" : "ltr"}
                  lang={SPEECH_LANG[target]}
                  className={`text-lg font-semibold text-stone-800 ${
                    isRtl(target) ? "text-right" : "text-left"
                  }`}
                >
                  {question.prompt[target]}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {question.options[target].map((option, index) => {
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
                        dir={isRtl(target) ? "rtl" : "ltr"}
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
                    {chosen === question.correctIndex
                      ? "✅ נכון!"
                      : "❌ לא בדיוק — התשובה הנכונה מסומנת בירוק."}
                  </p>
                )}
              </div>
            );
          })}
          {answeredCount === story.questions.length && (
            <p className="text-base font-semibold text-stone-700">
              סיימת: {correctCount} מתוך {story.questions.length} תשובות
              נכונות 🎉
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
        {isRead ? "✓ נקרא — לחץ לביטול" : "סמן כנקרא"}
      </button>
    </div>
  );
}
