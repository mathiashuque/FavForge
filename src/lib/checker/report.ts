import type { InspectedRemoteImage } from "./image";
import type { IcoFrame } from "./ico";
import { hasFrameSize } from "./ico";
import { scoreFindings, withFaviconPoints } from "./score";

export type FindingSeverity = "pass" | "warning" | "fail" | "info";
export type SectionId = "indexing" | "metadata" | "content" | "social" | "technical" | "favicon";
export type FaviconCategory = "classic" | "search" | "apple" | "manifest";
export type FindingCategory = Exclude<SectionId, "favicon"> | FaviconCategory;

export type Finding = {
  id: string;
  category: FindingCategory;
  severity: FindingSeverity;
  /** Localized-client message key; the browser maps this to its own dictionary copy. */
  messageKey: string;
  params?: Record<string, string | number>;
  /** Safe short evidence string, e.g. a normalized path or "96x96". Never raw remote text. */
  evidence?: string;
  /** Share of the section score; absent when the finding is informational. */
  points?: { earned: number; max: number };
};

export type PreviewAsset = { dataUrl: string } | null;

export type ScoreReport = {
  /** Overall rating from 1 to 10, with one decimal. */
  value: number;
  band: "good" | "fair" | "poor";
  /** The page keeps itself out of Google, which caps the rating. */
  blocked: boolean;
  contentNotScored: boolean;
  /** `earned` is null when nothing in the section could be scored. */
  sections: { id: SectionId; earned: number | null; max: number }[];
  /** Finding ids, most valuable fix first. */
  topFixes: string[];
};

export type CheckReport = {
  version: 2;
  requestedUrl: string;
  finalUrl: string;
  origin: string;
  title: string | null;
  score: ScoreReport;
  findings: Finding[];
  summary: { passCount: number; warningCount: number; failCount: number; infoCount: number };
  previews: { browser: PreviewAsset; search: PreviewAsset; ios: PreviewAsset; android: PreviewAsset };
};

/** Evidence about one discovered/fetched asset, gathered by the orchestrator (check.ts). */
export type AssetEvidence = {
  declared: boolean;
  path?: string;
  fetchFailed?: boolean;
  image?: InspectedRemoteImage;
};

export type ManifestEvidence = {
  declared: boolean;
  path?: string;
  fetchFailed?: boolean;
  validJson?: boolean;
  name?: string;
  shortName?: string;
  backgroundColor?: string;
  themeColor?: string;
  icon192?: { found: boolean; reachable: boolean; correctSize: boolean };
  icon512?: { found: boolean; reachable: boolean; correctSize: boolean };
  maskableIcon?: { found: boolean; reachable: boolean; square: boolean };
};

export type CheckEvidence = {
  requestedUrl: string;
  finalUrl: string;
  origin: string;
  title: string | null;
  svgFavicon: AssetEvidence;
  png96Favicon: AssetEvidence & { correctSize?: boolean };
  icoFavicon: AssetEvidence & { frames?: IcoFrame[] };
  appleTouchIcon: AssetEvidence & { correctSize?: boolean };
  manifest: ManifestEvidence;
};

function isSquare(image: InspectedRemoteImage | undefined): boolean {
  if (!image) return false;
  if (image.format === "unknown") return false;
  return image.square;
}

function pushFinding(findings: Finding[], finding: Finding): void {
  findings.push(finding);
}

/** Evaluates all favicon findings for a completed check from gathered evidence. Pure — no I/O. */
export function evaluateFindings(evidence: CheckEvidence): Finding[] {
  const findings: Finding[] = [];

  // --- Classic and SVG favicons -----------------------------------------------------------
  const svg = evidence.svgFavicon;
  if (!svg.declared) {
    pushFinding(findings, { id: "svg-not-declared", category: "classic", severity: "info", messageKey: "svgNotDeclared" });
  } else if (svg.fetchFailed) {
    pushFinding(findings, { id: "svg-unreachable", category: "classic", severity: "fail", messageKey: "svgUnreachable", evidence: svg.path });
  } else if (!svg.image || svg.image.format !== "svg" || !svg.image.safe) {
    pushFinding(findings, { id: "svg-malformed", category: "classic", severity: "fail", messageKey: "svgMalformed", evidence: svg.path });
  } else if (!isSquare(svg.image)) {
    pushFinding(findings, { id: "svg-not-square", category: "classic", severity: "warning", messageKey: "svgNotSquare", evidence: svg.path });
  } else {
    pushFinding(findings, { id: "svg-ok", category: "classic", severity: "pass", messageKey: "svgOk", evidence: svg.path });
  }

  const png96 = evidence.png96Favicon;
  if (png96.declared) {
    if (png96.fetchFailed) {
      pushFinding(findings, { id: "png96-unreachable", category: "classic", severity: "fail", messageKey: "png96Unreachable", evidence: png96.path });
    } else if (!png96.image || png96.image.format === "unknown") {
      pushFinding(findings, { id: "png96-malformed", category: "classic", severity: "fail", messageKey: "png96Malformed", evidence: png96.path });
    } else if (png96.correctSize === false) {
      const dims = "width" in png96.image ? `${png96.image.width}x${png96.image.height}` : undefined;
      pushFinding(findings, { id: "png96-wrong-size", category: "classic", severity: "warning", messageKey: "png96WrongSize", evidence: dims });
    } else {
      pushFinding(findings, { id: "png96-ok", category: "classic", severity: "pass", messageKey: "png96Ok", evidence: png96.path });
    }
  }

  const ico = evidence.icoFavicon;
  if (!ico.declared) {
    pushFinding(findings, { id: "ico-missing", category: "classic", severity: "warning", messageKey: "icoMissing" });
  } else if (ico.fetchFailed) {
    pushFinding(findings, { id: "ico-unreachable", category: "classic", severity: "fail", messageKey: "icoUnreachable", evidence: ico.path });
  } else if (!ico.frames || ico.frames.length === 0) {
    pushFinding(findings, { id: "ico-malformed", category: "classic", severity: "fail", messageKey: "icoMalformed", evidence: ico.path });
  } else {
    const missingSizes = [16, 32, 48].filter((size) => !hasFrameSize(ico.frames!, size));
    if (missingSizes.length > 0) {
      pushFinding(findings, {
        id: "ico-missing-frames",
        category: "classic",
        severity: "warning",
        messageKey: "icoMissingFrames",
        params: { sizes: missingSizes.join(", ") },
      });
    } else {
      pushFinding(findings, { id: "ico-ok", category: "classic", severity: "pass", messageKey: "icoOk", evidence: ico.path });
    }
  }

  // --- Search readiness ---------------------------------------------------------------------
  const png96IsUsable =
    png96.declared &&
    !png96.fetchFailed &&
    png96.image !== undefined &&
    png96.image.format !== "unknown" &&
    png96.image.format !== "svg" &&
    png96.image.width >= 48 &&
    isSquare(png96.image);
  const hasSearchCandidate =
    (svg.declared && !svg.fetchFailed && svg.image?.format === "svg" && svg.image.safe) ||
    png96IsUsable ||
    (ico.declared && !ico.fetchFailed && ico.frames && ico.frames.some((f) => f.width >= 48));

  if (hasSearchCandidate) {
    pushFinding(findings, { id: "search-ready", category: "search", severity: "pass", messageKey: "searchReady" });
  } else {
    pushFinding(findings, { id: "search-not-ready", category: "search", severity: "warning", messageKey: "searchNotReady" });
  }

  // --- Apple touch icon ----------------------------------------------------------------------
  const apple = evidence.appleTouchIcon;
  if (!apple.declared) {
    pushFinding(findings, { id: "apple-missing", category: "apple", severity: "warning", messageKey: "appleMissing" });
  } else if (apple.fetchFailed) {
    pushFinding(findings, { id: "apple-unreachable", category: "apple", severity: "fail", messageKey: "appleUnreachable", evidence: apple.path });
  } else if (!apple.image || apple.image.format === "unknown") {
    pushFinding(findings, { id: "apple-malformed", category: "apple", severity: "fail", messageKey: "appleMalformed", evidence: apple.path });
  } else if (!isSquare(apple.image)) {
    pushFinding(findings, { id: "apple-not-square", category: "apple", severity: "warning", messageKey: "appleNotSquare" });
  } else if (apple.correctSize === false) {
    const dims = "width" in apple.image ? `${apple.image.width}x${apple.image.height}` : undefined;
    pushFinding(findings, { id: "apple-wrong-size", category: "apple", severity: "warning", messageKey: "appleWrongSize", evidence: dims });
  } else {
    pushFinding(findings, { id: "apple-ok", category: "apple", severity: "pass", messageKey: "appleOk" });
  }
  if (evidence.title) {
    pushFinding(findings, { id: "apple-title", category: "apple", severity: "info", messageKey: "appleTitle", params: { title: evidence.title } });
  }

  // --- Manifest / Android --------------------------------------------------------------------
  const manifest = evidence.manifest;
  if (!manifest.declared) {
    pushFinding(findings, { id: "manifest-missing", category: "manifest", severity: "warning", messageKey: "manifestMissing" });
  } else if (manifest.fetchFailed) {
    pushFinding(findings, { id: "manifest-unreachable", category: "manifest", severity: "fail", messageKey: "manifestUnreachable", evidence: manifest.path });
  } else if (!manifest.validJson) {
    pushFinding(findings, { id: "manifest-invalid", category: "manifest", severity: "fail", messageKey: "manifestInvalid", evidence: manifest.path });
  } else {
    pushFinding(findings, { id: "manifest-ok", category: "manifest", severity: "pass", messageKey: "manifestOk", evidence: manifest.path });

    const missingFields = ["name", "shortName", "backgroundColor", "themeColor"].filter(
      (key) => !manifest[key as "name" | "shortName" | "backgroundColor" | "themeColor"],
    );
    if (missingFields.length > 0) {
      pushFinding(findings, { id: "manifest-fields", category: "manifest", severity: "warning", messageKey: "manifestFieldsMissing", params: { fields: missingFields.join(", ") } });
    } else {
      pushFinding(findings, { id: "manifest-fields-ok", category: "manifest", severity: "pass", messageKey: "manifestFieldsOk" });
    }

    for (const [key, label] of [
      ["icon192", "192x192"],
      ["icon512", "512x512"],
    ] as const) {
      const state = manifest[key];
      if (!state || !state.found) {
        pushFinding(findings, { id: `manifest-${key}-missing`, category: "manifest", severity: "warning", messageKey: `manifest${label === "192x192" ? "192" : "512"}Missing` });
      } else if (!state.reachable) {
        pushFinding(findings, { id: `manifest-${key}-unreachable`, category: "manifest", severity: "fail", messageKey: `manifest${label === "192x192" ? "192" : "512"}Unreachable` });
      } else if (!state.correctSize) {
        pushFinding(findings, { id: `manifest-${key}-wrong-size`, category: "manifest", severity: "warning", messageKey: `manifest${label === "192x192" ? "192" : "512"}WrongSize` });
      } else {
        pushFinding(findings, { id: `manifest-${key}-ok`, category: "manifest", severity: "pass", messageKey: `manifest${label === "192x192" ? "192" : "512"}Ok` });
      }
    }

    if (!manifest.maskableIcon || !manifest.maskableIcon.found) {
      pushFinding(findings, { id: "manifest-maskable-missing", category: "manifest", severity: "warning", messageKey: "manifestMaskableMissing" });
    } else if (!manifest.maskableIcon.reachable || !manifest.maskableIcon.square) {
      pushFinding(findings, { id: "manifest-maskable-invalid", category: "manifest", severity: "warning", messageKey: "manifestMaskableInvalid" });
    } else {
      pushFinding(findings, { id: "manifest-maskable-ok", category: "manifest", severity: "pass", messageKey: "manifestMaskableOk" });
    }
  }

  return findings;
}

export function summarizeFindings(findings: Finding[]): CheckReport["summary"] {
  const passCount = findings.filter((f) => f.severity === "pass").length;
  const warningCount = findings.filter((f) => f.severity === "warning").length;
  const failCount = findings.filter((f) => f.severity === "fail").length;
  const infoCount = findings.filter((f) => f.severity === "info").length;

  return { passCount, warningCount, failCount, infoCount };
}

export function buildReport(evidence: CheckEvidence, seoFindings: Finding[], previews: CheckReport["previews"]): CheckReport {
  const findings = [...seoFindings, ...withFaviconPoints(evaluateFindings(evidence))];
  return {
    version: 2,
    requestedUrl: evidence.requestedUrl,
    finalUrl: evidence.finalUrl,
    origin: evidence.origin,
    title: evidence.title,
    score: scoreFindings(findings),
    findings,
    summary: summarizeFindings(findings),
    previews,
  };
}
