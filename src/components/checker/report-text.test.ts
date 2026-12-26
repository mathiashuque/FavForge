import { describe, expect, it } from "vitest";
import { fillTemplate, formatPoints } from "./report-text";

describe("report text", () => {
  it("never rounds points up to a full score", () => {
    expect(formatPoints(0.97, "en")).toBe("0.9");
    expect(formatPoints(1, "en")).toBe("1");
    expect(formatPoints(7.7, "es")).toBe("7,7");
    expect(formatPoints(0.1 + 0.2, "en")).toBe("0.3");
    expect(formatPoints(0.8999999999, "en")).toBe("0.9");
  });

  it("inserts remote text literally", () => {
    expect(fillTemplate('"{title}"', { title: "$& cash" })).toBe('"$& cash"');
  });
});
