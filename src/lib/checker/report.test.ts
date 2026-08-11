import { describe, expect, it } from "vitest";
import { evaluateFindings, summarizeFindings, type CheckEvidence } from "./report";

const baseEvidence: CheckEvidence = {
  requestedUrl: "https://example.com",
  finalUrl: "https://example.com/",
  origin: "https://example.com",
  title: "Example",
  svgFavicon: { declared: false },
  png96Favicon: { declared: false },
  icoFavicon: { declared: false },
  appleTouchIcon: { declared: false },
  manifest: { declared: false },
};

describe("evaluateFindings + summarizeFindings", () => {
  it("produces a perfect summary when every required check passes with no warnings", () => {
    const evidence: CheckEvidence = {
      ...baseEvidence,
      svgFavicon: { declared: true, path: "/favicon.svg", image: { format: "svg", safe: true, square: true, width: 32, height: 32 } },
      png96Favicon: { declared: true, path: "/favicon-96.png", image: { format: "png", width: 96, height: 96, square: true }, correctSize: true },
      icoFavicon: {
        declared: true,
        path: "/favicon.ico",
        frames: [
          { width: 16, height: 16, bitCount: 32 },
          { width: 32, height: 32, bitCount: 32 },
          { width: 48, height: 48, bitCount: 32 },
        ],
      },
      appleTouchIcon: { declared: true, path: "/apple-touch-icon.png", image: { format: "png", width: 180, height: 180, square: true }, correctSize: true },
      manifest: {
        declared: true,
        path: "/manifest.webmanifest",
        validJson: true,
        name: "Example",
        shortName: "Ex",
        backgroundColor: "#fff",
        themeColor: "#000",
        icon192: { found: true, reachable: true, correctSize: true },
        icon512: { found: true, reachable: true, correctSize: true },
        maskableIcon: { found: true, reachable: true, square: true },
      },
    };

    const findings = evaluateFindings(evidence);
    const summary = summarizeFindings(findings);
    expect(summary.failCount).toBe(0);
    expect(summary.warningCount).toBe(0);
    expect(summary.status).toBe("perfect");
  });

  it("reports incomplete when a required asset fails", () => {
    const evidence: CheckEvidence = {
      ...baseEvidence,
      svgFavicon: { declared: true, path: "/favicon.svg", fetchFailed: true },
    };
    const findings = evaluateFindings(evidence);
    const summary = summarizeFindings(findings);
    expect(summary.failCount).toBeGreaterThan(0);
    expect(summary.status).toBe("incomplete");
  });

  it("reports needs-attention when only optional recommendations are missing", () => {
    const findings = evaluateFindings(baseEvidence);
    const summary = summarizeFindings(findings);
    expect(summary.failCount).toBe(0);
    expect(summary.warningCount).toBeGreaterThan(0);
    expect(summary.status).toBe("needs-attention");
  });

  it("flags a non-square SVG favicon as a warning, not a failure", () => {
    const evidence: CheckEvidence = {
      ...baseEvidence,
      svgFavicon: { declared: true, path: "/favicon.svg", image: { format: "svg", safe: true, square: false, width: 32, height: 16 } },
    };
    const findings = evaluateFindings(evidence);
    const svgFinding = findings.find((f) => f.id === "svg-not-square");
    expect(svgFinding?.severity).toBe("warning");
  });

  it("reports missing maskable icon as a warning, never a required fail", () => {
    const evidence: CheckEvidence = {
      ...baseEvidence,
      manifest: {
        declared: true,
        path: "/manifest.webmanifest",
        validJson: true,
        icon192: { found: true, reachable: true, correctSize: true },
        icon512: { found: true, reachable: true, correctSize: true },
        maskableIcon: { found: false, reachable: false, square: false },
      },
    };
    const findings = evaluateFindings(evidence);
    const maskableFinding = findings.find((f) => f.id === "manifest-maskable-missing");
    expect(maskableFinding?.severity).toBe("warning");
  });
});
