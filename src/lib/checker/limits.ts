/**
 * Central bounded constants for the SEO checker. Every remote-fetch, parsing, and
 * orchestration module in `src/lib/checker` imports its limits from here so the bounds are
 * defined once, are easy to audit, and are covered by unit tests.
 */

/** Maximum HTTP redirect hops followed for the document request or any discovered asset. */
export const MAX_REDIRECTS = 3;

/** Per-request connect+response timeout, in milliseconds. */
export const REQUEST_TIMEOUT_MS = 6_000;

/** Hard wall-clock budget for an entire check, across the document and every asset fetch. */
export const TOTAL_CHECK_BUDGET_MS = 20_000;

/** Maximum bytes read from any single response body (HTML, manifest, or image). */
export const MAX_RESPONSE_BYTES = 3 * 1024 * 1024;

/** Maximum bytes read while scanning the HTML document for `<link>` declarations. */
export const MAX_HTML_BYTES = 1 * 1024 * 1024;

/** Maximum bytes read while parsing a web app manifest. */
export const MAX_MANIFEST_BYTES = 256 * 1024;

/** Maximum bytes parsed from robots.txt, matching Google's documented limit. */
export const MAX_ROBOTS_BYTES = 500 * 1024;

/** Maximum number of distinct URLs, including the page itself, fetched for a single check. */
export const MAX_ASSET_FETCHES = 14;

/** Fetches kept free for the sitemap, whose URL is known only after robots.txt is read. */
export const SITEMAP_FETCH_RESERVE = 1;

/** Maximum decoded pixel count accepted when inspecting a fetched raster image (decode-bomb guard). */
export const MAX_DECODED_PIXELS = 20_000_000;

/** Maximum single dimension accepted when inspecting a fetched raster image. */
export const MAX_IMAGE_DIMENSION = 4096;

/** Maximum number of ICO frames parsed from a single .ico file. */
export const MAX_ICO_FRAMES = 32;

/** Maximum concurrent asset fetches issued for a single check. */
export const ASSET_FETCH_CONCURRENCY = 4;

/** Sanitized preview dimensions and per-preview encoded-byte budget. */
export const PREVIEW_SIZE_PX = 64;
export const MAX_PREVIEW_BYTES = 32 * 1024;

/** User-Agent sent with outbound checker requests; identifies the bounded, non-crawling nature of the tool. */
export const CHECKER_USER_AGENT = "FavForgeChecker/1 (+SEO audit; not a general crawler)";

/** Below this word count a page has almost no readable text; at the second bound it has enough. */
export const MIN_TEXT_WORDS = 50;
export const GOOD_TEXT_WORDS = 200;

/** Maximum start tags parsed from a page. Bounds parser time on deeply nested documents. */
export const MAX_HTML_TAGS = 15_000;
