import { describe, expect, it } from "vitest";
import {
  countByStatus,
  isVisible,
  ownKey,
  parseModerationState,
  partnerKey,
  statusOf,
  withStatus,
} from "./moderation";

describe("moderation", () => {
  it("defaults every current story to approved and visible", () => {
    expect(statusOf({}, ownKey("davids-guest-1-hello"))).toBe("approved");
    expect(isVisible({}, partnerKey("grandma-ruths-map"))).toBe(true);
  });

  it("pending/hidden open only for admin preview; deleted for nobody", () => {
    const pending = withStatus({}, ownKey("a"), "pending");
    expect(isVisible(pending, ownKey("a"))).toBe(false);
    expect(isVisible(pending, ownKey("a"), true)).toBe(true);

    const hidden = withStatus({}, ownKey("a"), "hidden");
    expect(isVisible(hidden, ownKey("a"))).toBe(false);
    expect(isVisible(hidden, ownKey("a"), true)).toBe(true);

    const deleted = withStatus({}, ownKey("a"), "deleted");
    expect(isVisible(deleted, ownKey("a"), true)).toBe(false);
  });

  it("approve/restore clears the overlay entry", () => {
    const hidden = withStatus({}, ownKey("a"), "hidden");
    expect(withStatus(hidden, ownKey("a"), "approved")).toEqual({});
  });

  it("parses only well-formed entries", () => {
    expect(parseModerationState(null)).toEqual({});
    expect(parseModerationState("not json")).toEqual({});
    expect(
      parseModerationState(
        JSON.stringify({
          "own:a": "hidden",
          "partner:b": "deleted",
          "own:c": "bogus",
          other: "hidden",
        }),
      ),
    ).toEqual({ "own:a": "hidden", "partner:b": "deleted" });
  });

  it("counts by status", () => {
    const state = withStatus(
      withStatus({}, ownKey("a"), "pending"),
      partnerKey("b"),
      "deleted",
    );
    expect(countByStatus(state, [ownKey("a"), partnerKey("b"), ownKey("c")])).toEqual({
      approved: 1,
      pending: 1,
      hidden: 0,
      deleted: 1,
    });
  });
});
