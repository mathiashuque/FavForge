import { describe, expect, it } from "vitest";
import { computeArtworkBoxSize, computeAxisPlacement } from "./layout";

describe("computeArtworkBoxSize", () => {
  it("matches the documented formula for default settings", () => {
    // padding 10, scale 100 => available fraction 0.8, box = 512 * 0.8 = 409.6 -> 410
    expect(computeArtworkBoxSize(512, 10, 100)).toBe(410);
  });

  it("rounds once at the final calculation", () => {
    expect(computeArtworkBoxSize(16, 10, 100)).toBe(Math.round(16 * 0.8));
  });

  it("never returns less than 1px", () => {
    expect(computeArtworkBoxSize(16, 30, 50)).toBeGreaterThanOrEqual(1);
  });

  it("can exceed target size when scale is high and padding is low", () => {
    expect(computeArtworkBoxSize(100, 0, 150)).toBe(150);
  });
});

describe("computeAxisPlacement", () => {
  it("centers art smaller than the canvas without clipping", () => {
    const placement = computeAxisPlacement(100, 60);
    expect(placement).toEqual({ destStart: 20, srcStart: 0, length: 60 });
  });

  it("clips art larger than the canvas symmetrically", () => {
    const placement = computeAxisPlacement(100, 150);
    expect(placement.destStart).toBe(0);
    expect(placement.srcStart).toBe(25);
    expect(placement.length).toBe(100);
  });

  it("fills the canvas exactly when sizes match", () => {
    expect(computeAxisPlacement(50, 50)).toEqual({ destStart: 0, srcStart: 0, length: 50 });
  });
});
