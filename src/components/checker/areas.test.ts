import { describe, expect, it } from "vitest";
import { sampleMixedReport, samplePerfectReport } from "../../../e2e/fixtures/checker-copy";
import { AREAS, areaFindings, initiallyOpenAreas } from "./areas";

describe("checker areas", () => {
  it("shows as many unlit pixels as a site that passes everything has checks", () => {
    const report = samplePerfectReport();
    expect(AREAS.map(({ id, checks }) => [id, checks])).toEqual(
      report.score.sections.map(({ id }) => [id, areaFindings(report, id).length]),
    );
  });

  it("puts every finding in exactly one area", () => {
    const report = sampleMixedReport();
    expect(AREAS.flatMap(({ id }) => areaFindings(report, id))).toHaveLength(report.findings.length);
  });

  it("opens only areas with something to fix or nothing scored", () => {
    expect(initiallyOpenAreas(samplePerfectReport())).toEqual([]);
    expect(initiallyOpenAreas(sampleMixedReport())).toEqual(["metadata", "favicon"]);
  });
});
