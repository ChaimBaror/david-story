/**
 * Preference learning from in-app behavior — local only.
 *
 * The app watches what the reader actually opens, finishes, favorites
 * and dismisses (our stories + partner stories) and turns that into
 * soft weights over topics/categories/themes, age group, reading
 * length and time of day. The weights nudge ranking (partner rails and
 * our own library order); manual settings always stay in charge
 * (hard filters and explicit choices win). Nothing is sent anywhere:
 * the learned profile lives in localStorage and can be paused or
 * reset from the settings sheet.
 *
 * Pure logic (no storage, no fetch) so it is unit-testable.
 */

export type ActivityKind = "open" | "finish" | "favorite" | "notInterested";

export interface ActivityEvent {
  kind: ActivityKind;
  source: "own" | "partner";
  slug: string;
  /** Topic/category/theme slugs of the story (either vocabulary). */
  topics: string[];
  /** Age group label, e.g. "3-5" (own) or first partner age label. */
  ageGroup?: string;
  minutes?: number;
  /** Local hour 0-23 when it happened. */
  hour: number;
}

export type DayPart = "morning" | "afternoon" | "evening" | "night";

export interface LearnedPrefs {
  /** When true, no new activity is recorded and no boost is applied. */
  paused: boolean;
  topicWeights: Record<string, number>;
  ageWeights: Record<string, number>;
  /** Running average of minutes of finished/favorited stories. */
  minutesAvg?: number;
  minutesSamples: number;
  dayParts: Record<DayPart, number>;
  opened: number;
  finished: number;
}

export const EMPTY_LEARNED: LearnedPrefs = {
  paused: false,
  topicWeights: {},
  ageWeights: {},
  minutesSamples: 0,
  dayParts: { morning: 0, afternoon: 0, evening: 0, night: 0 },
  opened: 0,
  finished: 0,
};

const DELTA: Record<ActivityKind, number> = {
  open: 0.3,
  finish: 1,
  favorite: 1.5,
  notInterested: -1.5,
};

const clampWeight = (w: number) => Math.max(-4, Math.min(4, w));

export function dayPartOf(hour: number): DayPart {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

/** Fold one activity event into the learned profile. */
export function recordActivity(
  learned: LearnedPrefs,
  event: ActivityEvent,
): LearnedPrefs {
  if (learned.paused) return learned;
  const delta = DELTA[event.kind];
  const topicWeights = { ...learned.topicWeights };
  for (const topic of new Set(event.topics)) {
    topicWeights[topic] = clampWeight((topicWeights[topic] ?? 0) + delta);
  }
  const ageWeights = { ...learned.ageWeights };
  if (event.ageGroup) {
    ageWeights[event.ageGroup] = clampWeight(
      (ageWeights[event.ageGroup] ?? 0) + delta,
    );
  }
  let { minutesAvg, minutesSamples } = learned;
  if (
    event.minutes &&
    (event.kind === "finish" || event.kind === "favorite")
  ) {
    minutesSamples += 1;
    minutesAvg =
      minutesAvg === undefined
        ? event.minutes
        : minutesAvg + (event.minutes - minutesAvg) / minutesSamples;
  }
  const dayParts = { ...learned.dayParts };
  if (event.kind === "open" || event.kind === "finish") {
    dayParts[dayPartOf(event.hour)] += 1;
  }
  return {
    ...learned,
    topicWeights,
    ageWeights,
    minutesAvg,
    minutesSamples,
    dayParts,
    opened: learned.opened + (event.kind === "open" ? 1 : 0),
    finished: learned.finished + (event.kind === "finish" ? 1 : 0),
  };
}

export interface BoostSubject {
  topics: string[];
  ageGroup?: string;
  minutes?: number;
  /** Current local hour, for the time-of-day signal. */
  hour?: number;
}

export interface LearnedBoost {
  /** Multiplier around 1 (roughly 0.55–1.9). */
  factor: number;
  /** Strongest positively-learned topic on this story, for the chip. */
  reasonTopic?: string;
}

/**
 * How much the learned profile likes a story. Topic weights dominate;
 * age, length and time-of-day are gentle nudges. A paused or empty
 * profile is neutral (factor 1, no reason).
 */
export function learnedBoost(
  learned: LearnedPrefs,
  subject: BoostSubject,
): LearnedBoost {
  if (learned.paused) return { factor: 1 };
  let topicSum = 0;
  let reasonTopic: string | undefined;
  let best = 0.9; // chip threshold: clearly liked, not one casual open
  for (const topic of new Set(subject.topics)) {
    const w = learned.topicWeights[topic] ?? 0;
    topicSum += w;
    if (w > best) {
      best = w;
      reasonTopic = topic;
    }
  }
  let factor = 1 + Math.max(-0.45, Math.min(0.7, topicSum * 0.14));

  if (subject.ageGroup) {
    const w = learned.ageWeights[subject.ageGroup] ?? 0;
    factor *= 1 + Math.max(-0.15, Math.min(0.2, w * 0.05));
  }
  if (subject.minutes && learned.minutesAvg && learned.minutesSamples >= 2) {
    const ratio = subject.minutes / learned.minutesAvg;
    if (ratio >= 0.5 && ratio <= 1.8) factor *= 1.08;
    else if (ratio > 3) factor *= 0.92;
  }
  if (subject.hour !== undefined) {
    const part = dayPartOf(subject.hour);
    const total = Object.values(learned.dayParts).reduce((a, b) => a + b, 0);
    // Evening/night readers get a small lift for calm bedtime stories.
    if (
      total >= 3 &&
      (part === "evening" || part === "night") &&
      learned.dayParts[part] / total >= 0.4 &&
      subject.topics.includes("bedtime")
    ) {
      factor *= 1.15;
      reasonTopic ??= "bedtime";
    }
  }
  return { factor, reasonTopic };
}

/** Top positively-learned topics, strongest first (for settings UI). */
export function topLearnedTopics(
  learned: LearnedPrefs,
  limit = 6,
): { topic: string; weight: number }[] {
  return Object.entries(learned.topicWeights)
    .filter(([, weight]) => weight > 0.5)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([topic, weight]) => ({ topic, weight }));
}
