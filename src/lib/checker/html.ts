import { parse } from "node-html-parser";
import { MAX_HTML_BYTES } from "./limits";

/**
 * Conservative, bounded HTML `<link>` discovery.
 *
 * Uses `node-html-parser` (a small, dependency-light HTML/DOM parser) instead of ad-hoc regex,
 * because regex cannot reliably tokenize HTML attribute syntax (quoting, whitespace, duplicate
 * attributes) without producing false matches. The parser is only ever used to read attribute
 * values off `<link>` and `<title>` elements — it never executes scripts, evaluates styles, or
 * causes any network activity, and its output is never injected back into FavForge's own DOM.
 */

export type DiscoveredLink = {
  rel: string;
  href: string;
  sizes?: string;
  type?: string;
};

export type HtmlDiscovery = {
  title: string | null;
  baseHref: string | null;
  links: DiscoveredLink[];
};

const RELEVANT_RELS = new Set(["icon", "apple-touch-icon", "apple-touch-icon-precomposed", "manifest"]);

export function discoverFromHtml(htmlBuffer: Buffer): HtmlDiscovery {
  const bounded = htmlBuffer.subarray(0, MAX_HTML_BYTES).toString("utf8");

  let root;
  try {
    root = parse(bounded, {
      lowerCaseTagName: true,
      comment: false,
      voidTag: { closingSlash: true },
    });
  } catch {
    return { title: null, baseHref: null, links: [] };
  }

  const titleEl = root.querySelector("title");
  const title = titleEl ? titleEl.text.trim().slice(0, 200) || null : null;
  const baseHref = root.querySelector("base[href]")?.getAttribute("href")?.trim().slice(0, 2000) || null;

  const links: DiscoveredLink[] = [];
  for (const el of root.querySelectorAll("link")) {
    const relTokens = (el.getAttribute("rel") ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const href = el.getAttribute("href");
    if (relTokens.length === 0 || !href) continue;
    const rel = relTokens.find((token) => RELEVANT_RELS.has(token));
    if (!rel) continue;
    links.push({
      rel,
      href: href.trim().slice(0, 2000),
      sizes: el.getAttribute("sizes")?.trim().slice(0, 50),
      type: el.getAttribute("type")?.trim().slice(0, 100),
    });
    if (links.length >= 50) break;
  }

  return { title, baseHref, links };
}

/** Applies the first HTML base URL without allowing non-network schemes. */
export function resolveDocumentBaseUrl(baseHref: string | null, documentUrl: URL): URL {
  if (!baseHref) return documentUrl;
  return resolveAssetUrl(baseHref, documentUrl) ?? documentUrl;
}

/** Resolves a discovered href against the document's final URL. Returns null for unsafe schemes. */
export function resolveAssetUrl(href: string, documentUrl: URL): URL | null {
  try {
    const resolved = new URL(href, documentUrl);
    if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return null;
    return resolved;
  } catch {
    return null;
  }
}
