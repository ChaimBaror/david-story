import { describe, expect, it } from "vitest";
import { flipClass, flipDirection } from "./PageFlip";

describe("flipDirection", () => {
  it("forward when turning to a later page (incl. cover -> page 1)", () => {
    expect(flipDirection(-1, 0)).toBe("forward");
    expect(flipDirection(2, 3)).toBe("forward");
  });
  it("backward when turning to an earlier page", () => {
    expect(flipDirection(3, 2)).toBe("backward");
    expect(flipDirection(0, -1)).toBe("backward");
  });
  it("null when the page did not change", () => {
    expect(flipDirection(1, 1)).toBeNull();
  });
});

describe("flipClass", () => {
  it("mirrors the spine edge for RTL vs LTR", () => {
    expect(flipClass("forward", true)).toBe("page-flip-forward-rtl");
    expect(flipClass("backward", true)).toBe("page-flip-backward-rtl");
    expect(flipClass("forward", false)).toBe("page-flip-forward-ltr");
    expect(flipClass("backward", false)).toBe("page-flip-backward-ltr");
  });
});
