import { parse, type HTMLElement } from "node-html-parser";
import { resolveAssetUrl, resolveDocumentBaseUrl } from "./html";
import { MAX_HTML_BYTES, MIN_TEXT_WORDS } from "./limits";

/** SEO-relevant facts read from one HTML document. Holds remote text; never sent to the client as is. */
export type PageFacts = {
  /** Base for relative URLs, after applying `<base href>`. */
  baseUrl: URL;
  title: string | null;
  description: string | null;
  lang: string | null;
  viewport: string | null;
  robotsMeta: string[];
  canonicals: string[];
  headingLevels: number[];
  wordCount: number;
  images: { total: number; missingAlt: number };
  internalLinks: number;
  og: { title: string | null; description: string | null; image: string | null };
  twitterCard: string | null;
  structuredData: { jsonLdTotal: number; jsonLdValid: number; microdata: boolean };
  looksClientRendered: boolean;
  truncated: boolean;
};

const MAX_TEXT_LENGTH = 2_000;
const APP_ROOT_SELECTOR = "#root, #app, #__next, #__nuxt";
const NON_CONTENT_SELECTOR = "head, script, style, noscript, template, svg";

function clean(value: string | null | undefined): string | null {
  return value?.replace(/\s+/g, " ").trim().slice(0, MAX_TEXT_LENGTH) || null;
}

function isValidJson(text: string): boolean {
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" && value !== null;
  } catch {
    return false;
  }
}

/** Segments by locale rules, so text in languages without spaces is still counted. */
function countWords(text: string, lang: string | null): number {
  let segmenter: Intl.Segmenter;
  try {
    segmenter = new Intl.Segmenter(lang ?? undefined, { granularity: "word" });
  } catch {
    segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
  }
  let count = 0;
  for (const segment of segmenter.segment(text)) if (segment.isWordLike) count += 1;
  return count;
}

function countInternalLinks(root: HTMLElement, baseUrl: URL, finalUrl: URL): number {
  return root.querySelectorAll("a[href]").filter((link) => {
    const href = link.getAttribute("href")?.trim();
    if (!href || href.startsWith("#")) return false;
    return resolveAssetUrl(href, baseUrl)?.host === finalUrl.host;
  }).length;
}

export function extractPageFacts(html: Buffer, finalUrl: URL): PageFacts {
  // The parser keeps the doctype as text, which would count as words.
  const source = html.subarray(0, MAX_HTML_BYTES).toString("utf8").replace(/<!doctype[^>]*>/i, "");
  const root = parse(source, {
    lowerCaseTagName: true,
    comment: false,
    voidTag: { closingSlash: true },
  });

  const metas = root.querySelectorAll("meta").map((el) => ({
    name: (el.getAttribute("name") ?? el.getAttribute("property") ?? "").trim().toLowerCase(),
    content: clean(el.getAttribute("content")),
  }));
  const meta = (name: string) => metas.find((entry) => entry.name === name && entry.content)?.content ?? null;

  const title = root.querySelectorAll("title").find((el) => !el.closest("svg"));
  const lang = clean(root.querySelector("html")?.getAttribute("lang"));
  const canonicals = root.querySelectorAll("link")
    .filter((el) => (el.getAttribute("rel") ?? "").toLowerCase().split(/\s+/).includes("canonical"))
    .map((el) => (el.getAttribute("href") ?? "").trim());
  const jsonLd = root.querySelectorAll("script")
    .filter((el) => (el.getAttribute("type") ?? "").trim().toLowerCase() === "application/ld+json");
  const images = root.querySelectorAll("img");
  const baseUrl = resolveDocumentBaseUrl(root.querySelector("base[href]")?.getAttribute("href")?.trim() ?? null, finalUrl);

  const hasExternalScript = root.querySelector("script[src]") !== null;
  const needsJavaScript = root.querySelector(APP_ROOT_SELECTOR) !== null
    || root.querySelectorAll("noscript").some((el) => /javascript/i.test(el.text));

  const facts = {
    baseUrl,
    title: clean(title?.text),
    description: meta("description"),
    lang,
    viewport: meta("viewport"),
    robotsMeta: metas.flatMap((entry) => (entry.name === "robots" || entry.name === "googlebot") && entry.content ? [entry.content] : []),
    canonicals: [...new Set(canonicals)],
    headingLevels: root.querySelectorAll("h1, h2, h3, h4, h5, h6").map((el) => Number(el.rawTagName.slice(1))),
    images: { total: images.length, missingAlt: images.filter((el) => el.getAttribute("alt") === undefined).length },
    internalLinks: countInternalLinks(root, baseUrl, finalUrl),
    og: { title: meta("og:title"), description: meta("og:description"), image: meta("og:image") },
    twitterCard: meta("twitter:card"),
    structuredData: {
      jsonLdTotal: jsonLd.length,
      jsonLdValid: jsonLd.filter((el) => isValidJson(el.rawText)).length,
      microdata: root.querySelector("[itemscope]") !== null,
    },
    truncated: html.length > MAX_HTML_BYTES,
  };

  // Last, because it removes nodes that the facts above depend on.
  for (const el of root.querySelectorAll(NON_CONTENT_SELECTOR)) el.remove();
  const wordCount = countWords(root.structuredText, lang);
  return { ...facts, wordCount, looksClientRendered: wordCount < MIN_TEXT_WORDS && hasExternalScript && needsJavaScript };
}
