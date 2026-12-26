import type { ApiErrorCode } from "@/lib/api/contract";
import type { FetchedResource } from "./fetcher";
import { resolveAssetUrl } from "./html";
import { inspectRemoteImage } from "./image";
import type { PageFacts } from "./page-facts";
import { isAllowedForGooglebot, parseRobotsTxt } from "./robots";
import type { SeoEvidence } from "./seo-rules";

export type FetchOutcome = { ok: true; resource: FetchedResource } | { ok: false; code: ApiErrorCode };
export type Fetcher = (url: URL) => Promise<FetchOutcome>;

const GZIP_MAGIC = Buffer.from([0x1f, 0x8b]);

/** A server error or rate limit says nothing about whether the file is set up correctly. */
function isInconclusive(status: number): boolean {
  return status === 429 || status >= 500;
}

/** Sites often refuse automated requests for files that search engines can read. */
function isRefused(status: number): boolean {
  return status === 401 || status === 403;
}

function isSuccess(status: number): boolean {
  return status >= 200 && status < 300;
}

function looksLikeSitemap(body: Buffer): boolean {
  return body.subarray(0, 2).equals(GZIP_MAGIC) || /<(?:\w+:)?(?:urlset|sitemapindex)[\s>]/i.test(body.toString("utf8"));
}

async function checkSitemap(url: URL | null, declared: boolean, fetcher: Fetcher): Promise<SeoEvidence["sitemap"]> {
  const absent = declared ? "broken" : "missing";
  if (!url) return absent;
  const outcome = await fetcher(url);
  // Real sitemaps can be far larger than the response cap, so hitting it proves the file exists.
  if (!outcome.ok) return outcome.code === "RESPONSE_TOO_LARGE" ? "found" : "unverified";
  const { status, body } = outcome.resource;
  if (isInconclusive(status) || isRefused(status)) return "unverified";
  return isSuccess(status) && looksLikeSitemap(body) ? "found" : absent;
}

/** Reads robots.txt, then the sitemap it declares or the conventional /sitemap.xml. */
export async function checkRobotsAndSitemap(
  finalUrl: URL,
  fetchRobots: Fetcher,
  fetchSitemap: Fetcher,
): Promise<Pick<SeoEvidence, "robots" | "sitemap">> {
  const robotsUrl = new URL("/robots.txt", finalUrl);
  const outcome = await fetchRobots(robotsUrl);
  const known = outcome.ok && !isInconclusive(outcome.resource.status);
  const parsed = known && isSuccess(outcome.resource.status) ? parseRobotsTxt(outcome.resource.body) : { groups: [], sitemaps: [] };

  const declared = parsed.sitemaps.at(0);
  const sitemapUrl = declared === undefined ? new URL("/sitemap.xml", finalUrl) : resolveAssetUrl(declared, robotsUrl);
  const sitemap = await checkSitemap(sitemapUrl, declared !== undefined, fetchSitemap);
  if (!known) {
    // An unread robots.txt may declare a sitemap elsewhere, so its absence here proves nothing.
    return { robots: "unverified", sitemap: sitemap === "missing" ? "unverified" : sitemap };
  }
  const allowed = isAllowedForGooglebot(parsed, `${finalUrl.pathname}${finalUrl.search}`);
  return { robots: allowed ? "allowed" : "blocked", sitemap };
}

export async function checkOgImage(facts: PageFacts, fetcher: Fetcher): Promise<SeoEvidence["ogImage"]> {
  if (!facts.og.image) return "missing";
  const url = resolveAssetUrl(facts.og.image, facts.baseUrl);
  if (!url) return "broken";
  const outcome = await fetcher(url);
  if (!outcome.ok) return "unverified";
  const { status, contentType, body } = outcome.resource;
  if (isInconclusive(status) || isRefused(status)) return "unverified";
  if (!isSuccess(status)) return "broken";
  const image = await inspectRemoteImage(body);
  // Valid formats that the inspector does not decode, such as AVIF, still count by content type.
  return image.format !== "unknown" || contentType?.toLowerCase().startsWith("image/") ? "ok" : "broken";
}
