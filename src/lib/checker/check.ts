import { ApiError } from "@/lib/api/response";
import { fetchPublicResource } from "./fetcher";
import { discoverFromHtml, resolveAssetUrl, resolveDocumentBaseUrl, type DiscoveredLink } from "./html";
import { parseIcoDirectory, type IcoFrame } from "./ico";
import { createSafePreviewDataUrl, inspectRemoteImage, type InspectedRemoteImage } from "./image";
import { ASSET_FETCH_CONCURRENCY, MAX_ASSET_FETCHES, SITEMAP_FETCH_RESERVE, TOTAL_CHECK_BUDGET_MS } from "./limits";
import { hasSizeToken, parseManifest, type ManifestIcon } from "./manifest";
import { extractPageFacts } from "./page-facts";
import { buildReport, type AssetEvidence, type CheckEvidence, type CheckReport, type ManifestEvidence, type PreviewAsset } from "./report";
import { evaluateSeoFindings } from "./seo-rules";
import { checkOgImage, checkRobotsAndSitemap, type FetchOutcome } from "./site-files";
import { parseCheckerTargetUrl } from "./url-safety";

type Budget = { count: number; active: number; waiters: Array<() => void> };
type EvaluatedImage = AssetEvidence & { correctSize?: boolean; preview: PreviewAsset };
type IcoAssetEvidence = AssetEvidence & { frames?: IcoFrame[] };

async function acquireFetchSlot(budget: Budget): Promise<void> {
  if (budget.active >= ASSET_FETCH_CONCURRENCY) {
    await new Promise<void>((resolve) => budget.waiters.push(resolve));
  }
  budget.active += 1;
}

function releaseFetchSlot(budget: Budget): void {
  budget.active -= 1;
  budget.waiters.shift()?.();
}

/** Fetches within the shared budget. The sitemap is requested late, so other assets leave it a slot. */
async function safeFetch(url: URL, deadlineAt: number, budget: Budget, maxFetches = MAX_ASSET_FETCHES - SITEMAP_FETCH_RESERVE): Promise<FetchOutcome> {
  const refusal = (): FetchOutcome | null => {
    if (Date.now() >= deadlineAt) return { ok: false, code: "FETCH_TIMEOUT" };
    return budget.count >= maxFetches ? { ok: false, code: "UNREACHABLE_TARGET" } : null;
  };
  const refusedEarly = refusal();
  if (refusedEarly) return refusedEarly;
  await acquireFetchSlot(budget);
  try {
    const refused = refusal();
    if (refused) return refused;
    budget.count += 1;
    return { ok: true, resource: await fetchPublicResource(url, deadlineAt) };
  } catch (error) {
    return { ok: false, code: error instanceof ApiError ? error.code : "UNREACHABLE_TARGET" };
  } finally {
    releaseFetchSlot(budget);
  }
}

function isHtml(contentType: string | null): boolean {
  return !contentType || /^\s*(?:text\/html|application\/xhtml\+xml)\b/i.test(contentType);
}

function normalizedPath(url: URL): string {
  return `${url.pathname}${url.search}`.slice(0, 300);
}

function isExpectedSize(image: InspectedRemoteImage, expectedSize: number | undefined): boolean | undefined {
  if (!expectedSize || image.format === "unknown") return undefined;
  if (image.format === "svg") return image.square;
  return image.width === expectedSize && image.height === expectedSize;
}

async function evaluateImageCandidates(
  links: DiscoveredLink[],
  baseUrl: URL,
  deadlineAt: number,
  budget: Budget,
  expectedSize?: number,
  accepts: (image: InspectedRemoteImage, correctSize: boolean | undefined) => boolean = (image) => image.format !== "unknown",
): Promise<EvaluatedImage> {
  if (links.length === 0) return { declared: false, preview: null };
  let firstFailure: EvaluatedImage | undefined;
  for (const link of links) {
    const url = resolveAssetUrl(link.href, baseUrl);
    if (!url) {
      firstFailure ??= { declared: true, fetchFailed: true, preview: null };
      continue;
    }
    const outcome = await safeFetch(url, deadlineAt, budget);
    if (!outcome.ok || outcome.resource.status < 200 || outcome.resource.status >= 300) {
      firstFailure ??= { declared: true, path: normalizedPath(url), fetchFailed: true, preview: null };
      continue;
    }
    const image = await inspectRemoteImage(outcome.resource.body);
    const correctSize = isExpectedSize(image, expectedSize);
    const previewDataUrl = await createSafePreviewDataUrl(outcome.resource.body, image);
    const evidence: EvaluatedImage = {
      declared: true,
      path: normalizedPath(url),
      image,
      correctSize,
      preview: previewDataUrl ? { dataUrl: previewDataUrl } : null,
    };
    if (accepts(image, correctSize)) return evidence;
    firstFailure ??= evidence;
  }
  return firstFailure ?? { declared: true, fetchFailed: true, preview: null };
}

async function evaluateIcoCandidates(urls: URL[], deadlineAt: number, budget: Budget, wasDeclared: boolean): Promise<IcoAssetEvidence> {
  let firstFailure: IcoAssetEvidence | undefined;
  for (const url of urls) {
    const outcome = await safeFetch(url, deadlineAt, budget);
    if (!outcome.ok || outcome.resource.status < 200 || outcome.resource.status >= 300) {
      firstFailure ??= { declared: wasDeclared, path: normalizedPath(url), fetchFailed: wasDeclared };
      continue;
    }
    const parsed = parseIcoDirectory(outcome.resource.body);
    if (parsed.ok) return { declared: true, path: normalizedPath(url), frames: parsed.frames };
    firstFailure ??= { declared: true, path: normalizedPath(url), frames: [] };
  }
  return firstFailure ?? { declared: wasDeclared, fetchFailed: wasDeclared };
}

function manifestCandidates(icons: ManifestIcon[], size: number | undefined, maskable: boolean): ManifestIcon[] {
  return icons.filter((icon) => {
    const purposes = (icon.purpose ?? "any").toLowerCase().split(/\s+/);
    if (maskable) return purposes.includes("maskable");
    if (purposes.includes("maskable") && !purposes.includes("any")) return false;
    if (size === undefined) return false;
    return hasSizeToken(icon.sizes, size);
  });
}

async function evaluateManifestIcons(
  icons: ManifestIcon[],
  manifestUrl: URL,
  deadlineAt: number,
  budget: Budget,
  expectedSize?: number,
): Promise<{ found: boolean; reachable: boolean; correctSize: boolean; preview: PreviewAsset }> {
  if (icons.length === 0) return { found: false, reachable: false, correctSize: false, preview: null };
  let reached = false;
  let preview: PreviewAsset = null;
  for (const icon of icons) {
    const url = resolveAssetUrl(icon.src, manifestUrl);
    if (!url) continue;
    const outcome = await safeFetch(url, deadlineAt, budget);
    if (!outcome.ok || outcome.resource.status < 200 || outcome.resource.status >= 300) continue;
    reached = true;
    const image = await inspectRemoteImage(outcome.resource.body);
    const correctSize = image.format !== "unknown" && (image.format === "svg"
      ? image.square
      : expectedSize === undefined ? image.square : image.width === expectedSize && image.height === expectedSize);
    const dataUrl = await createSafePreviewDataUrl(outcome.resource.body, image);
    preview ??= dataUrl ? { dataUrl } : null;
    if (correctSize) return { found: true, reachable: true, correctSize: true, preview };
  }
  return { found: true, reachable: reached, correctSize: false, preview };
}

async function evaluateManifest(
  links: DiscoveredLink[],
  baseUrl: URL,
  deadlineAt: number,
  budget: Budget,
): Promise<{ evidence: ManifestEvidence; preview: PreviewAsset }> {
  if (links.length === 0) return { evidence: { declared: false }, preview: null };
  for (const link of links) {
    const manifestUrl = resolveAssetUrl(link.href, baseUrl);
    if (!manifestUrl) continue;
    const outcome = await safeFetch(manifestUrl, deadlineAt, budget);
    if (!outcome.ok || outcome.resource.status < 200 || outcome.resource.status >= 300) continue;
    const parsed = parseManifest(outcome.resource.body);
    if (!parsed.ok) return { evidence: { declared: true, path: normalizedPath(manifestUrl), validJson: false }, preview: null };

    const [icon192, icon512, maskable] = await Promise.all([
      evaluateManifestIcons(manifestCandidates(parsed.manifest.icons, 192, false), manifestUrl, deadlineAt, budget, 192),
      evaluateManifestIcons(manifestCandidates(parsed.manifest.icons, 512, false), manifestUrl, deadlineAt, budget, 512),
      evaluateManifestIcons(manifestCandidates(parsed.manifest.icons, undefined, true), manifestUrl, deadlineAt, budget),
    ]);
    return {
      evidence: {
        declared: true,
        path: normalizedPath(manifestUrl),
        validJson: true,
        name: parsed.manifest.name,
        shortName: parsed.manifest.shortName,
        backgroundColor: parsed.manifest.backgroundColor,
        themeColor: parsed.manifest.themeColor,
        icon192: { found: icon192.found, reachable: icon192.reachable, correctSize: icon192.correctSize },
        icon512: { found: icon512.found, reachable: icon512.reachable, correctSize: icon512.correctSize },
        maskableIcon: { found: maskable.found, reachable: maskable.reachable, square: maskable.correctSize },
      },
      preview: icon192.preview,
    };
  }
  return { evidence: { declared: true, fetchFailed: true }, preview: null };
}

/** Runs one bounded, SSRF-safe and evidence-based SEO audit of a single page, favicon included. */
export async function runSiteCheck(rawInput: string): Promise<CheckReport> {
  const parsed = parseCheckerTargetUrl(rawInput);
  if (!parsed.ok) throw new ApiError(400, "INVALID_URL", "Enter a valid public http:// or https:// website URL on port 80 or 443.");

  const deadlineAt = Date.now() + TOTAL_CHECK_BUDGET_MS;
  const budget: Budget = { count: 0, active: 0, waiters: [] };
  const documentFetch = await safeFetch(parsed.url, deadlineAt, budget);
  if (!documentFetch.ok) throw new ApiError(502, "UNREACHABLE_TARGET", "The website could not be reached.");
  const doc = documentFetch.resource;
  if (doc.status >= 400) throw new ApiError(502, "TARGET_ERROR_STATUS", "The website answered with an error status.");
  if (doc.status < 200 || doc.status >= 300) throw new ApiError(502, "UNREACHABLE_TARGET", "The website did not return a usable page.");
  if (!isHtml(doc.contentType)) throw new ApiError(422, "NOT_HTML", "The address does not return an HTML page.");

  const facts = extractPageFacts(doc.body, doc.finalUrl);
  const discovery = discoverFromHtml(doc.body);
  const finalUrl = doc.finalUrl;
  const assetBaseUrl = resolveDocumentBaseUrl(discovery.baseHref, finalUrl);
  const iconLinks = discovery.links.filter((link) => link.rel === "icon");
  const svgLinks = iconLinks.filter((link) => (link.type ?? "").toLowerCase().includes("svg") || link.href.toLowerCase().split(/[?#]/)[0].endsWith(".svg"));
  const png96Links = iconLinks.filter((link) => hasSizeToken(link.sizes, 96));
  const icoLinks = iconLinks.filter((link) => (link.type ?? "").toLowerCase().includes("icon") || link.href.toLowerCase().split(/[?#]/)[0].endsWith(".ico"));
  const appleLinks = discovery.links.filter((link) => link.rel === "apple-touch-icon" || link.rel === "apple-touch-icon-precomposed");
  const manifestLinks = discovery.links.filter((link) => link.rel === "manifest");

  // Started before the icon checks so that a page with many icons cannot use up their fetches.
  const fetchFile = (url: URL) => safeFetch(url, deadlineAt, budget);
  const fetchSitemap = (url: URL) => safeFetch(url, deadlineAt, budget, MAX_ASSET_FETCHES);
  const siteFiles = Promise.all([checkRobotsAndSitemap(finalUrl, fetchFile, fetchSitemap), checkOgImage(facts, fetchFile)]);

  const [[robotsAndSitemap, ogImage], svgFavicon, png96Favicon, icoFavicon, appleTouchIcon, manifestResult] = await Promise.all([
    siteFiles,
    evaluateImageCandidates(svgLinks, assetBaseUrl, deadlineAt, budget, undefined, (image) => image.format === "svg" && image.square),
    evaluateImageCandidates(png96Links, assetBaseUrl, deadlineAt, budget, 96, (_image, correct) => correct === true),
    evaluateIcoCandidates(
      icoLinks.length > 0
        ? icoLinks.flatMap((link) => { const url = resolveAssetUrl(link.href, assetBaseUrl); return url ? [url] : []; })
        : [new URL("/favicon.ico", finalUrl)],
      deadlineAt,
      budget,
      icoLinks.length > 0,
    ),
    evaluateImageCandidates(appleLinks, assetBaseUrl, deadlineAt, budget, 180, (_image, correct) => correct === true),
    evaluateManifest(manifestLinks, assetBaseUrl, deadlineAt, budget),
  ]);

  const evidence: CheckEvidence = {
    requestedUrl: parsed.url.toString(),
    finalUrl: finalUrl.toString(),
    origin: finalUrl.origin,
    title: discovery.title,
    svgFavicon,
    png96Favicon,
    icoFavicon,
    appleTouchIcon,
    manifest: manifestResult.evidence,
  };
  const seoFindings = evaluateSeoFindings({ finalUrl, facts, robotsTag: doc.robotsTag, ...robotsAndSitemap, ogImage });
  return buildReport(evidence, seoFindings, {
    browser: svgFavicon.preview ?? png96Favicon.preview,
    search: png96Favicon.preview ?? svgFavicon.preview,
    ios: appleTouchIcon.preview,
    android: manifestResult.preview,
  });
}
