import type { Lang, Sentence, WordGloss } from "@/lib/types";

export type Segment =
  | { kind: "text"; text: string }
  | { kind: "gloss"; text: string; gloss: WordGloss };

/**
 * Split a sentence into plain text and glossed-word segments for the target
 * language, so glossed words can render as tappable buttons.
 */
export function sentenceSegments(sentence: Sentence, target: Lang): Segment[] {
  const text = sentence.text[target];
  const lower = text.toLocaleLowerCase();

  const hits = sentence.glosses
    .map((gloss) => {
      const form = gloss.forms[target];
      const start = lower.indexOf(form.toLocaleLowerCase());
      return start === -1
        ? null
        : { start, end: start + form.length, gloss };
    })
    .filter((hit) => hit !== null)
    .sort((a, b) => a.start - b.start);

  const segments: Segment[] = [];
  let cursor = 0;
  for (const hit of hits) {
    if (hit.start < cursor) continue; // overlapping gloss; keep the first
    if (hit.start > cursor) {
      segments.push({ kind: "text", text: text.slice(cursor, hit.start) });
    }
    segments.push({
      kind: "gloss",
      text: text.slice(hit.start, hit.end),
      gloss: hit.gloss,
    });
    cursor = hit.end;
  }
  if (cursor < text.length) {
    segments.push({ kind: "text", text: text.slice(cursor) });
  }
  return segments;
}
