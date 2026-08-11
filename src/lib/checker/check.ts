import { ApiError } from "@/lib/api/response";
import { parseCheckerTargetUrl } from "./url-safety";
import { fetchPublicResource, type FetchedResource } from "./fetcher";
import { discoverFromHtml, resolveAssetUrl, type DiscoveredLink } from "./html";
import { parseManifest, parseSizes } from "./manifest";
import { parseIcoDirectory, type IcoFrame } from "./ico";
import { inspectRemoteImage, type InspectedRemoteImage } from "./image";
import { buildReport, type AssetEvidence, type CheckEvidence, type CheckReport, type ManifestEvidence, type PreviewAsset } from "./report";
import { MAX_ASSET_FETCHES, TOTAL_CHECK_BUDGET_MS } from "./limits";

type FetchOutcome = { ok: true; resource: FetchedResource } | { ok: false };
type Budget = { count: number };

async function safeFetch(url: URL, deadlineAt: number, budget: Budget): Promise<FetchOutcome> {
  if (budget.count >= MAX_ASSET_FETCHES || Date.now() >= deadlineAt) return { ok: false };
  budget.count += 1;
  try {
    const resource = await fetchPublicResource(url, deadlineAt);
    return { ok: true, resource };
  } catch {
    return { ok: false };
  }
}

function findLink(links: DiscoveredLink[], predicate: (link: DiscoveredLink) => boolean): DiscoveredLink | undefined {
  return links.find(predicate);
}

function normalizedPath(url: URL): string {
  return `${url.pathname}${url.search}`.slice(0, 300);
}

function toPreviewAsset(image: InspectedRemoteImage | undefined, url: URL | undefined): PreviewAsset {
  if (!image || !url || image.format === "unknown") return null;
  return { url: url.toString(), kind: image.format === "svg" ? "svg" : "raster" };
}

type IcoAssetEvidence = AssetEvidence & { frames?: IcoFrame[] };

/**
 * Orchestrates a full favicon check: fetches the document, discovers icon/manifest
 * declarations, fetches a bounded set of candidate assets, inspects them, and builds the
 * typed report. Respects a shared wall-clock budget across every request it issues.
 */
export async function runFaviconCheck(rawInput: string): Promise<CheckReport> {
  const parsed = parseCheckerTargetUrl(rawInput);
  if (!parsed.ok) {
    throw new ApiError(400, "INVALID_URL", "Enter a valid http:// or https:// website URL.");
  }

  const deadlineAt = Date.now() + TOTAL_CHECK_BUDGET_MS;
  const budget: Budget = { count: 0 };

  const documentFetch = await safeFetch(parsed.url, deadlineAt, budget);
  if (!documentFetch.ok) {
    throw new ApiError(502, "UNREACHABLE_TARGET", "The website could not be reached.");
  }
  const doc = documentFetch.resource;
  if (doc.status < 200 || doc.status >= 400) {
    throw new ApiError(502, "UNREACHABLE_TARGET", "The website did not return a usable page.");
  }

  const discovery = discoverFromHtml(doc.body);
  const finalUrl = doc.finalUrl;

  // --- Classic/SVG favicon candidates -------------------------------------------------------
  const iconLinks = discovery.links.filter((l) => l.rel === "icon" || l.rel === "shortcut icon");
  const svgLink = findLink(iconLinks, (l) => (l.type ?? "").includes("svg") || l.href.toLowerCase().endsWith(".svg"));
  const png96Link = findLink(iconLinks, (l) => (l.sizes ?? "").toLowerCase() === "96x96");
  const icoLink = findLink(iconLinks, (l) => (l.type ?? "").includes("icon") || l.href.toLowerCase().endsWith(".ico"));

  const svgFavicon = await evaluateImageAsset(svgLink, finalUrl, deadlineAt, budget);
  const png96Favicon = await evaluateImageAsset(png96Link, finalUrl, deadlineAt, budget, 96);

  const icoFavicon: IcoAssetEvidence = icoLink
    ? await evaluateIcoAsset(resolveAssetUrl(icoLink.href, finalUrl), deadlineAt, budget, true)
    : await evaluateIcoAsset(new URL("/favicon.ico", finalUrl), deadlineAt, budget, false);

  // --- Apple touch icon ----------------------------------------------------------------------
  const appleLink = findLink(discovery.links, (l) => l.rel === "apple-touch-icon" || l.rel === "apple-touch-icon-precomposed");
  const appleTouchIcon = await evaluateImageAsset(appleLink, finalUrl, deadlineAt, budget, 180);

  // --- Manifest ------------------------------------------------------------------------------
  const manifestLink = findLink(discovery.links, (l) => l.rel === "manifest");
  const manifestResult = await evaluateManifest(manifestLink, finalUrl, deadlineAt, budget);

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

  const browserSource = svgFavicon.image ? { image: svgFavicon.image, link: svgLink } : { image: png96Favicon.image, link: png96Link };
  const searchSource = png96Favicon.image ? { image: png96Favicon.image, link: png96Link } : { image: svgFavicon.image, link: svgLink };

  const previews: CheckReport["previews"] = {
    browser: toPreviewAsset(browserSource.image, browserSource.link ? (resolveAssetUrl(browserSource.link.href, finalUrl) ?? undefined) : undefined),
    search: toPreviewAsset(searchSource.image, searchSource.link ? (resolveAssetUrl(searchSource.link.href, finalUrl) ?? undefined) : undefined),
    ios: toPreviewAsset(appleTouchIcon.image, appleLink ? (resolveAssetUrl(appleLink.href, finalUrl) ?? undefined) : undefined),
    android: manifestResult.androidPreviewUrl ? { url: manifestResult.androidPreviewUrl, kind: "raster" } : null,
  };

  return buildReport(evidence, previews);
}

async function evaluateImageAsset(
  link: DiscoveredLink | undefined,
  documentUrl: URL,
  deadlineAt: number,
  budget: Budget,
  expectedSize?: number,
): Promise<AssetEvidence & { correctSize?: boolean }> {
  if (!link) return { declared: false };
  const url = resolveAssetUrl(link.href, documentUrl);
  if (!url) return { declared: true, fetchFailed: true };

  const outcome = await safeFetch(url, deadlineAt, budget);
  if (!outcome.ok || outcome.resource.status < 200 || outcome.resource.status >= 300) {
    return { declared: true, path: normalizedPath(url), fetchFailed: true };
  }

  const image = await inspectRemoteImage(outcome.resource.body);
  let correctSize: boolean | undefined;
  if (expectedSize && image.format !== "unknown") {
    correctSize = image.format === "svg" ? image.square : image.width === expectedSize && image.height === expectedSize;
  }
  return { declared: true, path: normalizedPath(url), image, correctSize };
}

async function evaluateIcoAsset(url: URL | null, deadlineAt: number, budget: Budget, wasDeclared: boolean): Promise<IcoAssetEvidence> {
  if (!url) return { declared: wasDeclared, fetchFailed: true };
  const outcome = await safeFetch(url, deadlineAt, budget);
  if (!outcome.ok || outcome.resource.status < 200 || outcome.resource.status >= 300) {
    return { declared: wasDeclared, path: normalizedPath(url), fetchFailed: wasDeclared };
  }
  const parsed = parseIcoDirectory(outcome.resource.body);
  if (!parsed.ok) {
    return { declared: true, path: normalizedPath(url), frames: [] };
  }
  return { declared: true, path: normalizedPath(url), frames: parsed.frames };
}

async function evaluateManifest(
  link: DiscoveredLink | undefined,
  documentUrl: URL,
  deadlineAt: number,
  budget: Budget,
): Promise<{ evidence: ManifestEvidence; androidPreviewUrl?: string }> {
  if (!link) return { evidence: { declared: false } };
  const manifestUrl = resolveAssetUrl(link.href, documentUrl);
  if (!manifestUrl) return { evidence: { declared: true, fetchFailed: true } };

  const outcome = await safeFetch(manifestUrl, deadlineAt, budget);
  if (!outcome.ok || outcome.resource.status < 200 || outcome.resource.status >= 300) {
    return { evidence: { declared: true, path: normalizedPath(manifestUrl), fetchFailed: true } };
  }

  const parsed = parseManifest(outcome.resource.body);
  if (!parsed.ok) {
    return { evidence: { declared: true, path: normalizedPath(manifestUrl), validJson: false } };
  }

  const icon192Link = findManifestIcon(parsed.manifest.icons, 192, false);
  const icon512Link = findManifestIcon(parsed.manifest.icons, 512, false);
  const maskableLink = findManifestIcon(parsed.manifest.icons, undefined, true);

  const icon192 = await evaluateManifestIcon(icon192Link, manifestUrl, deadlineAt, budget, 192);
  const icon512 = await evaluateManifestIcon(icon512Link, manifestUrl, deadlineAt, budget, 512);
  const maskable = await evaluateManifestIcon(maskableLink, manifestUrl, deadlineAt, budget, undefined);

  let androidPreviewUrl: string | undefined;
  if (icon192Link && icon192.reachable) {
    const url = resolveAssetUrl(icon192Link.src, manifestUrl);
    if (url) androidPreviewUrl = url.toString();
  }

  return {
    evidence: {
      declared: true,
      path: normalizedPath(manifestUrl),
      validJson: true,
      name: parsed.manifest.name,
      shortName: parsed.manifest.shortName,
      backgroundColor: parsed.manifest.backgroundColor,
      themeColor: parsed.manifest.themeColor,
      icon192: { found: !!icon192Link, reachable: icon192.reachable, correctSize: icon192.correctSize },
      icon512: { found: !!icon512Link, reachable: icon512.reachable, correctSize: icon512.correctSize },
      maskableIcon: { found: !!maskableLink, reachable: maskable.reachable, square: maskable.correctSize },
    },
    androidPreviewUrl,
  };
}

function findManifestIcon(icons: { src: string; sizes?: string; purpose?: string }[], size: number | undefined, maskable: boolean) {
  return icons.find((icon) => {
    const purposes = (icon.purpose ?? "any").toLowerCase().split(/\s+/);
    if (maskable) return purposes.includes("maskable");
    if (purposes.includes("maskable") && !purposes.includes("any")) return false;
    if (size === undefined) return false;
    const dims = parseSizes(icon.sizes);
    return dims?.width === size && dims.height === size;
  });
}

async function evaluateManifestIcon(
  icon: { src: string; sizes?: string } | undefined,
  manifestUrl: URL,
  deadlineAt: number,
  budget: Budget,
  expectedSize: number | undefined,
): Promise<{ reachable: boolean; correctSize: boolean }> {
  if (!icon) return { reachable: false, correctSize: false };
  const url = resolveAssetUrl(icon.src, manifestUrl);
  if (!url) return { reachable: false, correctSize: false };
  const outcome = await safeFetch(url, deadlineAt, budget);
  if (!outcome.ok || outcome.resource.status < 200 || outcome.resource.status >= 300) {
    return { reachable: false, correctSize: false };
  }
  const image = await inspectRemoteImage(outcome.resource.body);
  if (image.format === "unknown") return { reachable: true, correctSize: false };
  if (image.format === "svg") return { reachable: true, correctSize: image.square };
  if (expectedSize === undefined) return { reachable: true, correctSize: image.square };
  return { reachable: true, correctSize: image.width === expectedSize && image.height === expectedSize };
}
