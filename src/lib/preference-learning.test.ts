import { describe, expect, it } from "vitest";
import {
  EMPTY_LEARNED,
  dayPartOf,
  learnedBoost,
  recordActivity,
  topLearnedTopics,
  type ActivityEvent,
} from "./preference-learning";

function event(partial: Partial<ActivityEvent>): ActivityEvent {
  return {
    kind: "finish",
    source: "partner",
    slug: "x",
    topics: ["animals"],
    hour: 19,
    ...partial,
  };
}

describe("preference learning", () => {
  it("finishing animal stories boosts animal stories with a reason", () => {
    let learned = EMPTY_LEARNED;
    learned = recordActivity(learned, event({ slug: "a" }));
    learned = recordActivity(learned, event({ slug: "b" }));
    const boost = learnedBoost(learned, { topics: ["animals", "humor"] });
    expect(boost.factor).toBeGreaterThan(1.2);
    expect(boost.reasonTopic).toBe("animals");
    const other = learnedBoost(learned, { topics: ["judaism"] });
    expect(other.factor).toBe(1);
    expect(other.reasonTopic).toBeUndefined();
  });

  it("not-interested pushes a topic down", () => {
    const learned = recordActivity(
      EMPTY_LEARNED,
      event({ kind: "notInterested", topics: ["humor"] }),
    );
    expect(learnedBoost(learned, { topics: ["humor"] }).factor).toBeLessThan(1);
  });

  it("paused profile records nothing and boosts nothing", () => {
    const paused = { ...EMPTY_LEARNED, paused: true };
    const after = recordActivity(paused, event({}));
    expect(after).toBe(paused);
    expect(learnedBoost(paused, { topics: ["animals"] }).factor).toBe(1);
  });

  it("weights clamp and minutes average tracks finished length", () => {
    let learned = EMPTY_LEARNED;
    for (let i = 0; i < 10; i++) {
      learned = recordActivity(
        learned,
        event({ kind: "favorite", minutes: 4, slug: `s${i}` }),
      );
    }
    expect(learned.topicWeights.animals).toBeLessThanOrEqual(4);
    expect(learned.minutesAvg).toBeCloseTo(4);
    // A much longer story is gently dampened for a short-story reader.
    const long = learnedBoost(learned, { topics: [], minutes: 20 });
    const fitting = learnedBoost(learned, { topics: [], minutes: 5 });
    expect(fitting.factor).toBeGreaterThan(long.factor);
  });

  it("evening readers get a bedtime lift at night", () => {
    let learned = EMPTY_LEARNED;
    for (let i = 0; i < 4; i++) {
      learned = recordActivity(
        learned,
        event({ kind: "open", topics: ["bedtime"], hour: 20, slug: `n${i}` }),
      );
    }
    const night = learnedBoost(learned, { topics: ["bedtime"], hour: 20 });
    const morning = learnedBoost(learned, { topics: ["bedtime"], hour: 8 });
    expect(night.factor).toBeGreaterThan(morning.factor);
    expect(dayPartOf(20)).toBe("evening");
    expect(dayPartOf(2)).toBe("night");
  });

  it("topLearnedTopics surfaces only clearly-liked topics", () => {
    let learned = recordActivity(EMPTY_LEARNED, event({ topics: ["animals"] }));
    learned = recordActivity(learned, event({ kind: "open", topics: ["humor"] }));
    expect(topLearnedTopics(learned).map((t) => t.topic)).toEqual(["animals"]);
  });
});
