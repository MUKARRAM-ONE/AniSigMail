import { describe, expect, test } from "bun:test";
import { contrast, ensureContrast, readableOn } from "../../lib/engine/color";

describe("color", () => {
  test("measures contrast", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(contrast("#777777", "#777777")).toBeCloseTo(1, 5);
  });
  test("keeps readable colors unchanged", () => {
    expect(ensureContrast("#0f766e", "#ffffff")).toEqual({ color: "#0f766e", adjusted: false });
  });
  test.each([
    ["#ffee00", "#ffffff"],
    ["#ffffff", "#ffffff"],
    ["#111111", "#000000"],
    ["#808080", "#7a7a7a"],
  ])("makes %s readable on %s", (color, background) => {
    const result = ensureContrast(color, background);
    expect(result.adjusted).toBe(true);
    expect(contrast(result.color, background)).toBeGreaterThanOrEqual(4.5);
  });
  test("picks black or white for text on a fill", () => {
    expect(readableOn("#ffee00")).toBe("#000000");
    expect(readableOn("#1e3a8a")).toBe("#ffffff");
  });
});
