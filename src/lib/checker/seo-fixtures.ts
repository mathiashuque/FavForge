import type { PageFacts } from "./page-facts";
import type { SeoEvidence } from "./seo-rules";

/** Test fixtures: a page that passes every SEO rule. */
const pageUrl = new URL("https://example.com/page");

export const goodFacts: PageFacts = {
  baseUrl: pageUrl,
  title: "A clear and useful page title",
  description: "A description that is long enough to explain what this page offers to a reader.",
  lang: "en",
  viewport: "width=device-width, initial-scale=1",
  robotsMeta: [],
  canonicals: ["https://example.com/page"],
  headingLevels: [1, 2, 3],
  wordCount: 500,
  images: { total: 2, missingAlt: 0 },
  internalLinks: 5,
  og: { title: "Title", description: "Description", image: "/og.png" },
  twitterCard: "summary_large_image",
  structuredData: { jsonLdTotal: 1, jsonLdValid: 1, microdata: false },
  looksClientRendered: false,
  truncated: false,
};

export const goodEvidence: SeoEvidence = {
  finalUrl: pageUrl,
  facts: goodFacts,
  robotsTag: null,
  robots: "allowed",
  sitemap: "found",
  ogImage: "ok",
};
