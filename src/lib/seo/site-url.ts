/**
 * Resolves FavForge's own production origin from `SITE_URL`, normalized to a trailing-slash-free
 * absolute HTTPS origin (e.g. "https://favforge.example.com"). Returns `undefined` whenever
 * `SITE_URL` is unset or invalid, so callers fall back to relative metadata instead of guessing a
 * domain. On a real Vercel production deployment (`VERCEL_ENV === "production"`) a missing or
 * invalid value is logged loudly instead of silently defaulting.
 */

function normalize(rawValue: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(rawValue);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;
  if (parsed.username || parsed.password) return null;
  if (parsed.pathname !== "/" && parsed.pathname !== "") return null;
  if (parsed.search || parsed.hash) return null;

  return parsed.origin;
}

let warned = false;

function warnMisconfiguredProduction(): void {
  if (warned) return;
  warned = true;
  console.error(
    "SITE_URL is not configured (or is not an absolute https:// origin) on a production deployment. " +
      "Canonical URLs, sitemap/robots host entries, and absolute social-preview images will be omitted " +
      "until a valid SITE_URL is set. See README.md's \"Required Vercel configuration\" section.",
  );
}

/**
 * Returns FavForge's own absolute production origin (no trailing slash), or `undefined` when
 * `SITE_URL` is unset/invalid — which is expected and safe in local development, tests, and
 * preview builds.
 */
export function getSiteUrl(): string | undefined {
  const raw = process.env.SITE_URL?.trim();
  const normalized = raw ? normalize(raw) : null;

  if (!normalized && process.env.VERCEL_ENV === "production") {
    warnMisconfiguredProduction();
  }

  return normalized ?? undefined;
}

/** `metadataBase` for `Metadata` objects: the site origin as a `URL`, or `undefined` when unconfigured. */
export function getMetadataBase(): URL | undefined {
  const siteUrl = getSiteUrl();
  return siteUrl ? new URL(siteUrl) : undefined;
}

/** Exposed only for tests; resets the one-time production warning latch. */
export function resetSiteUrlWarningForTests(): void {
  warned = false;
}
