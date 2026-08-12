import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/response";

const fetchMock = vi.fn();

vi.mock("./fetcher", () => ({
  fetchPublicResource: (...args: unknown[]) => fetchMock(...args),
}));

const { runFaviconCheck } = await import("./check");

function textResponse(url: string, body: string, contentType = "text/html") {
  return { finalUrl: new URL(url), status: 200, contentType, body: Buffer.from(body), location: null };
}

describe("runFaviconCheck", () => {
  it("rejects an invalid URL before making any request", async () => {
    await expect(runFaviconCheck("not a url")).rejects.toMatchObject({ code: "INVALID_URL" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a credential-bearing URL before making any request", async () => {
    await expect(runFaviconCheck("https://user:pass@example.com")).rejects.toMatchObject({ code: "INVALID_URL" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("surfaces UNREACHABLE_TARGET when the document fetch fails", async () => {
    fetchMock.mockRejectedValueOnce(new ApiError(502, "UNREACHABLE_TARGET", "down"));
    await expect(runFaviconCheck("https://example.com")).rejects.toMatchObject({ code: "UNREACHABLE_TARGET" });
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

    const report = await runFaviconCheck("https://example.com");
    expect(report.version).toBe(1);
    expect(report.title).toBe("Example");
    const svgFinding = report.findings.find((f) => f.id === "svg-ok");
    expect(svgFinding).toBeDefined();
    expect(report.findings.some((f) => f.id === "apple-missing")).toBe(true);
    expect(report.findings.some((f) => f.id === "manifest-missing")).toBe(true);
    expect(report.summary.status).not.toBe("perfect");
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
    const report = await runFaviconCheck("https://example.com");
    expect(report.findings.some((finding) => finding.id === "png96-ok")).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(expect.objectContaining({ pathname: "/icons/good.png" }), expect.any(Number));
  });
});
