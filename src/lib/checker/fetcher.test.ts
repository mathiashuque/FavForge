import { createServer, type RequestListener, type Server } from "node:http";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_RESPONSE_BYTES } from "./limits";

vi.mock("./url-safety", async () => {
  const actual = await vi.importActual<typeof import("./url-safety")>("./url-safety");
  return {
    ...actual,
    isDisallowedAddress: () => false,
    parseCheckerTargetUrl: (value: string) => ({ ok: true as const, url: new URL(value) }),
    resolveAndValidateRedirectTarget: (location: string, current: URL) => ({ ok: true as const, url: new URL(location, current) }),
  };
});

const { fetchPublicResource } = await import("./fetcher");
let server: Server | undefined;

afterEach(async () => {
  vi.restoreAllMocks();
  if (server) await new Promise<void>((resolve) => server!.close(() => resolve()));
  server = undefined;
});

async function listen(handler: RequestListener): Promise<URL> {
  server = createServer(handler);
  await new Promise<void>((resolve) => server!.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Test server did not bind a TCP port");
  return new URL(`http://127.0.0.1:${address.port}/`);
}

describe("fetchPublicResource", () => {
  it("applies the response byte cap to redirect bodies", async () => {
    const url = await listen((_req, res) => {
      res.writeHead(302, { Location: "/next" });
      res.end(Buffer.alloc(MAX_RESPONSE_BYTES + 1));
    });
    await expect(fetchPublicResource(url, Date.now() + 2_000)).rejects.toMatchObject({ status: 413, code: "RESPONSE_TOO_LARGE" });
  });

  it("enforces an absolute deadline while bytes keep arriving and closes the socket", async () => {
    let socketClosed = false;
    const url = await listen((req, res) => {
      req.socket.on("close", () => { socketClosed = true; });
      res.writeHead(200, { "Content-Type": "text/plain" });
      const timer = setInterval(() => res.write("x"), 15);
      res.on("close", () => clearInterval(timer));
    });
    const started = Date.now();
    await expect(fetchPublicResource(url, Date.now() + 80)).rejects.toMatchObject({ status: 504, code: "FETCH_TIMEOUT" });
    expect(Date.now() - started).toBeLessThan(500);
    await vi.waitFor(() => expect(socketClosed).toBe(true));
  });

  it("captures the X-Robots-Tag header", async () => {
    const url = await listen((req, res) => {
      if (req.url === "/blocked") res.setHeader("X-Robots-Tag", "noindex");
      res.end("ok");
    });
    expect((await fetchPublicResource(new URL("/blocked", url), Date.now() + 2_000)).robotsTag).toBe("noindex");
    expect((await fetchPublicResource(url, Date.now() + 2_000)).robotsTag).toBeNull();
  });
});
