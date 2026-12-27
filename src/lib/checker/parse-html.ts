import { parse, type HTMLElement } from "node-html-parser";
import { MAX_HTML_BYTES, MAX_HTML_TAGS } from "./limits";

/** Returns the index of the first start tag over the limit, or the text length. */
function tagLimitIndex(text: string): number {
  const startTag = /<[a-zA-Z]/g;
  let count = 0;
  for (let match = startTag.exec(text); match; match = startTag.exec(text)) {
    count += 1;
    if (count > MAX_HTML_TAGS) return match.index;
  }
  return text.length;
}

/**
 * Parses untrusted HTML within fixed bounds. The parser slows down with the square of the nesting
 * depth, and depth can never exceed the number of start tags, so capping tags also caps the time.
 */
export function parseHtml(html: Buffer): { root: HTMLElement; truncated: boolean } {
  // The parser keeps the doctype as text, which would count as words.
  const source = html.subarray(0, MAX_HTML_BYTES).toString("utf8").replace(/<!doctype[^<>]*>/i, "");
  const end = tagLimitIndex(source);
  const root = parse(source.slice(0, end), { lowerCaseTagName: true, comment: false, voidTag: { closingSlash: true } });
  return { root, truncated: html.length > MAX_HTML_BYTES || end < source.length };
}
