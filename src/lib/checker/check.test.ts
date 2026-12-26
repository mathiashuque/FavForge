import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/response";

const fetchMock = vi.fn();

vi.mock("./fetcher", () => ({
  fetchPublicResource: (...args: unknown[]) => fetchMock(...args),
}));

const { runSiteCheck } = await import("./check");

function textResponse(url: string, body: string, contentType = "text/html") {
  return { finalUrl: new URL(url), status: 200, contentType, body: Buffer.from(body), location: null };
}

beforeEach(() => {
  fetchMock.mockReset();
});

describe("runSiteCheck", () => {
  it("rejects an invalid URL before making any request", async () => {
    await expect(runSiteCheck("not a url")).rejects.toMatchObject({ code: "INVALID_URL" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a credential-bearing URL before making any request", async () => {
    await expect(runSiteCheck("https://user:pass@example.com")).rejects.toMatchObject({ code: "INVALID_URL" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("surfaces UNREACHABLE_TARGET when the document fetch fails", async () => {
    fetchMock.mockRejectedValueOnce(new ApiError(502, "UNREACHABLE_TARGET", "down"));
    await expect(runSiteCheck("https://example.com")).rejects.toMatchObject({ code: "UNREACHABLE_TARGET" });
  });

  it("builds a report with an svg favicon pass and manifest/apple warnings when only an SVG icon is declared", async () => {
    fetchMock.mockImplementation(async (url: URL) => {
      if (url.pathname === "/") {
        return textResponse(
          url.toString(),
          '<html><head><title>Example</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"></head></html>',
        );
      }
      if (url.pathname === "/favicon.svg") {
        return textResponse(url.toString(), '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"></svg>', "image/svg+xml");
      }
      throw new ApiError(502, "UNREACHABLE_TARGET", "not found");
    });

    const report = await runSiteCheck("https://example.com");
    expect(report.version).toBe(2);
    expect(report.title).toBe("Example");
    const svgFinding = report.findings.find((f) => f.id === "svg-ok");
    expect(svgFinding).toBeDefined();
    expect(report.findings.some((f) => f.id === "apple-missing")).toBe(true);
    expect(report.findings.some((f) => f.id === "manifest-missing")).toBe(true);
    expect(report.summary.warningCount).toBeGreaterThan(0);
    expect(report.previews.browser?.dataUrl).toMatch(/^data:image\/png;base64,/);
  });

  it("uses base href, rel/size tokens, and a later valid candidate", async () => {
    fetchMock.mockImplementation(async (url: URL) => {
      if (url.pathname === "/") return textResponse(url.toString(), '<base href="/icons/"><link rel="alternate icon" href="bad.png" sizes="48x48 96x96"><link rel="icon" href="good.png" sizes="96x96 any">');
      if (url.pathname === "/icons/bad.png") return textResponse(url.toString(), "not an image", "image/png");
      if (url.pathname === "/icons/good.png") {
        const { makePng } = await import("@/lib/image/test-fixtures");
        return { finalUrl: url, status: 200, contentType: "image/png", body: await makePng(96, 96), location: null };
      }
      throw new ApiError(502, "UNREACHABLE_TARGET", "not found");
    });
    const report = await runSiteCheck("https://example.com");
    expect(report.findings.some((finding) => finding.id === "png96-ok")).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(expect.objectContaining({ pathname: "/icons/good.png" }), expect.any(Number));
  });
});

const pageHtml = '<html lang="en"><head><title>A clear and useful page title</title><link rel="canonical" href="/page"><meta property="og:image" content="/og.png"></head><body><h1>Hi</h1></body></html>';
const sitemapXml = '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>';

type Route = { status?: number; body?: string | Buffer; type?: string; throws?: ApiError };

/** Serves the given paths and answers 404 for the rest. */
function serve(routes: Record<string, Route>, finalPageUrl = "https://example.com/page") {
  fetchMock.mockImplementation(async (url: URL) => {
    const isPage = url.pathname === "/page";
    const route = routes[url.pathname] ?? (isPage ? { body: pageHtml } : { status: 404 });
    if (route.throws) throw route.throws;
    return {
      finalUrl: isPage ? new URL(finalPageUrl) : url,
      status: route.status ?? 200,
      contentType: route.type ?? "text/html",
      body: Buffer.from(route.body ?? ""),
      robotsTag: null,
      location: null,
    };
  });
}

async function findingIds(routes: Record<string, Route>): Promise<string[]> {
  serve(routes);
  return (await runSiteCheck("https://example.com/page")).findings.map((f) => f.id);
}

describe("full SEO report", () => {
  it("scores the page and finds the conventional sitemap", async () => {
    const { makePng } = await import("@/lib/image/test-fixtures");
    serve({ "/sitemap.xml": { body: sitemapXml }, "/og.png": { body: await makePng(120, 63), type: "image/png" } });
    const report = await runSiteCheck("https://example.com/page");
    const ids = report.findings.map((f) => f.id);
    expect(ids).toEqual(expect.arrayContaining(["robots-ok", "sitemap-ok", "og-image-ok", "canonical-ok", "ico-missing"]));
    expect(report.score.value).toBeGreaterThanOrEqual(1);
    expect(report.score.value).toBeLessThan(10);
    expect(report.score.sections).toHaveLength(6);
  });

  it("rejects error pages and non-HTML documents", async () => {
    serve({ "/page": { status: 404, body: pageHtml } });
    await expect(runSiteCheck("https://example.com/page")).rejects.toMatchObject({ code: "TARGET_ERROR_STATUS", status: 502 });
    serve({ "/page": { body: "%PDF", type: "application/pdf" } });
    await expect(runSiteCheck("https://example.com/page")).rejects.toMatchObject({ code: "NOT_HTML", status: 422 });
  });

  it("accepts a page without a content type", async () => {
    fetchMock.mockImplementation(async (url: URL) => ({ finalUrl: url, status: url.pathname === "/page" ? 200 : 404, contentType: null, body: Buffer.from(pageHtml), robotsTag: null, location: null }));
    await expect(runSiteCheck("https://example.com/page")).resolves.toMatchObject({ version: 2 });
  });

  it.each<[string, Record<string, Route>, string]>([
    ["an HTML fallback is not a sitemap", { "/sitemap.xml": { body: "<html></html>" } }, "sitemap-missing"],
    ["an oversized sitemap exists", { "/sitemap.xml": { throws: new ApiError(413, "RESPONSE_TOO_LARGE", "big") } }, "sitemap-ok"],
    ["a sitemap timeout proves nothing", { "/sitemap.xml": { throws: new ApiError(504, "FETCH_TIMEOUT", "slow") } }, "sitemap-unverified"],
    ["a declared sitemap is used", { "/robots.txt": { body: "Sitemap: /custom.xml" }, "/custom.xml": { body: sitemapXml } }, "sitemap-ok"],
    ["a declared sitemap that is gone", { "/robots.txt": { body: "Sitemap: /custom.xml" } }, "sitemap-broken"],
    ["a gzip sitemap", { "/robots.txt": { body: "Sitemap: /s.xml.gz" }, "/s.xml.gz": { body: Buffer.from([0x1f, 0x8b, 0x08]) } }, "sitemap-ok"],
    ["no robots.txt", {}, "robots-ok"],
    ["a robots.txt server error", { "/robots.txt": { status: 503 } }, "robots-unverified"],
    ["no sitemap claim while robots.txt is unknown", { "/robots.txt": { status: 503 } }, "sitemap-unverified"],
    ["a blocking robots.txt", { "/robots.txt": { body: "User-agent: *\nDisallow: /page" } }, "robots-blocked"],
    ["a broken og:image", {}, "og-image-broken"],
    ["an og:image that is not an image", { "/og.png": { body: "<html></html>" } }, "og-image-broken"],
    ["a sitemap that refuses automated requests", { "/robots.txt": { body: "Sitemap: /custom.xml" }, "/custom.xml": { status: 403 } }, "sitemap-unverified"],
    ["an og:image that refuses automated requests", { "/og.png": { status: 403 } }, "og-image-unverified"],
    ["a forbidden robots.txt sets no rules", { "/robots.txt": { status: 403 } }, "robots-ok"],
    ["an og:image timeout", { "/og.png": { throws: new ApiError(504, "FETCH_TIMEOUT", "slow") } }, "og-image-unverified"],
  ])("%s", async (_name, routes, id) => {
    expect(await findingIds(routes)).toContain(id);
  });

  it("uses the origin reached after redirects", async () => {
    serve({}, "https://www.example.org/page");
    await runSiteCheck("https://example.com/page");
    const requested = fetchMock.mock.calls.map(([url]) => String(url));
    expect(requested).toContain("https://www.example.org/robots.txt");
    expect(requested).toContain("https://www.example.org/sitemap.xml");
  });

  it("still checks the sitemap when icons use up their fetches", async () => {
    const icons = Array.from({ length: 20 }, (_, i) => `<link rel="icon" sizes="96x96" href="/i${i}.png">`).join("");
    const ids = await findingIds({
      "/page": { body: pageHtml.replace("</head>", `${icons}</head>`) },
      "/sitemap.xml": { body: sitemapXml },
    });
    expect(ids).toContain("sitemap-ok");
    expect(fetchMock.mock.calls.length).toBeLessThanOrEqual(14);
  });
});
