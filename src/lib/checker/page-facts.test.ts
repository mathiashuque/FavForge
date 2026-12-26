import { describe, expect, it } from "vitest";
import { MAX_HTML_BYTES } from "./limits";
import { extractPageFacts } from "./page-facts";

const pageUrl = new URL("https://example.com/blog/post");
const facts = (html: string) => extractPageFacts(Buffer.from(html), pageUrl);

describe("extractPageFacts", () => {
  it("reads every fact from a complete page", () => {
    expect(facts(`<!doctype html><html lang="en"><head>
      <title> Fish &amp;  chips </title>
      <META NAME="Description" content="A description">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta name="robots" content="index"><meta name="googlebot" content="noindex">
      <link rel="canonical" href="/blog/post"><link rel="canonical" href="/blog/post">
      <meta property="og:title" content="OG title"><meta name="og:description" content="OG description">
      <meta property="og:image" content="/og.png"><meta name="twitter:card" content="summary">
      <script type="application/ld+json">{"@type":"Article"}</script>
      <script type="application/ld+json">{broken</script>
    </head><body><h1>Hello world</h1><h3>Third level</h3><p>four more words here</p>
      <img src="a.png" alt=""><img src="b.png">
      <a href="/about">x</a></body></html>`)).toEqual({
      baseUrl: pageUrl,
      title: "Fish & chips",
      description: "A description",
      lang: "en",
      viewport: "width=device-width, initial-scale=1",
      robotsMeta: ["index", "noindex"],
      canonicals: ["/blog/post"],
      headingLevels: [1, 3],
      wordCount: 9,
      images: { total: 2, missingAlt: 1 },
      internalLinks: 1,
      og: { title: "OG title", description: "OG description", image: "/og.png" },
      twitterCard: "summary",
      structuredData: { jsonLdTotal: 2, jsonLdValid: 1, microdata: false },
      looksClientRendered: false,
      truncated: false,
    });
  });

  it("does not use an SVG title as the page title", () => {
    expect(facts("<body><svg><title>Icon</title></svg></body>").title).toBeNull();
  });

  it("counts visible words only", () => {
    expect(facts(`<body><p>one</p><p>two</p><script>a b c</script><style>d e</style><noscript>f g</noscript>
      <template>h i</template><svg><text>j k</text></svg></body>`).wordCount).toBe(2);
  });

  it("decodes entities before counting words", () => {
    expect(facts("<body><p>one&nbsp;two &amp; three</p></body>").wordCount).toBe(3);
  });

  it("counts words in languages without spaces", () => {
    expect(facts("<body><p>これは日本語の文章です</p></body>").wordCount).toBeGreaterThan(1);
  });

  it("counts only links to other pages on the same host", () => {
    expect(facts(`<body><a href="/a">1</a><a href="https://example.com/b">2</a><a href="#top">3</a>
      <a href="mailto:a@example.com">4</a><a href="https://other.com/">5</a><a href="https://[bad">6</a></body>`).internalLinks).toBe(2);
    expect(facts('<head><base href="https://other.com/"></head><body><a href="a">1</a></body>').internalLinks).toBe(0);
  });

  it("recognizes microdata", () => {
    expect(facts('<body><div itemscope itemtype="https://schema.org/Product"></div></body>').structuredData.microdata).toBe(true);
  });

  it("detects pages that need JavaScript to show content", () => {
    const shell = '<div id="root"></div><script src="/a.js"></script>';
    expect(facts(`<body>${shell}</body>`).looksClientRendered).toBe(true);
    expect(facts('<body><noscript>Please enable JavaScript.</noscript><script src="/a.js"></script></body>').looksClientRendered).toBe(true);
    expect(facts(`<body>${shell}<p>${"word ".repeat(60)}</p></body>`).looksClientRendered).toBe(false);
    expect(facts("<body><p>short</p></body>").looksClientRendered).toBe(false);
  });

  it("handles oversized and empty documents", () => {
    expect(facts("a".repeat(MAX_HTML_BYTES + 1)).truncated).toBe(true);
    expect(facts("")).toMatchObject({ title: null, wordCount: 0, truncated: false });
  });
});
