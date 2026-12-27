import { describe, expect, it } from "vitest";
import { nextMenuIndex } from "../src/index";
import { popoverPosition } from "../src/utils/popover";

describe("popover helpers", () => {
  const viewport = { width: 400, height: 300 };
  it("prefers the space below and flips above when only that fits better", () => {
    expect(popoverPosition({ left: 20, top: 20, bottom: 52 }, { width: 100, height: 100 }, viewport)).toEqual({ left: 20, top: 60 });
    expect(popoverPosition({ left: 20, top: 240, bottom: 272 }, { width: 100, height: 100 }, viewport)).toEqual({ left: 20, top: 132 });
  });
  it("stays inside a narrow viewport", () => {
    expect(popoverPosition({ left: 380, top: 20, bottom: 52 }, { width: 200, height: 100 }, viewport).left).toBe(192);
    expect(popoverPosition({ left: 0, top: 20, bottom: 52 }, { width: 900, height: 900 }, viewport)).toEqual({ left: 8, top: 8 });
  });
  it("wraps vertical menu focus", () => {
    expect(nextMenuIndex("ArrowDown", 2, 3)).toBe(0);
    expect(nextMenuIndex("ArrowUp", 0, 3)).toBe(2);
    expect(nextMenuIndex("End", 0, 3)).toBe(2);
    expect(nextMenuIndex("Tab", 0, 3)).toBeUndefined();
    expect(nextMenuIndex("ArrowDown", -1, 0)).toBeUndefined();
  });
});
