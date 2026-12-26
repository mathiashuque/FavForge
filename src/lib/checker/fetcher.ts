import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { promises as dns } from "node:dns";
import type { LookupAddress } from "node:dns";
import { ApiError } from "@/lib/api/response";
import { isDisallowedAddress, isIpLiteralHostname, parseCheckerTargetUrl, resolveAndValidateRedirectTarget } from "./url-safety";
import { CHECKER_USER_AGENT, MAX_REDIRECTS, MAX_RESPONSE_BYTES, REQUEST_TIMEOUT_MS } from "./limits";

/**
 * The SSRF-safe bounded fetch boundary for the checker.
 *
 * Security model: Node's `http`/`https` `request()` accepts a custom `lookup` function that is
 * invoked at connection time to resolve the hostname to a socket address. We supply a `lookup`
 * that performs DNS resolution itself (via `dns.promises.lookup`), rejects the request if every
 * candidate address is disallowed, and hands back only a validated address for the actual
 * socket connection. Because resolution and validation happen inside the same function Node
 * calls immediately before connecting, there is no separate "resolve, validate, then connect"
 * window an attacker could exploit with a DNS-rebinding response change (no cached address is
 * reused across time). The `Host` header / TLS SNI still use the original hostname, so virtual
 * hosting and certificate validation are unaffected — only the low-level socket address is
 * pinned to a value we already checked.
 *
 * Redirects are not delegated to Node/undici's own redirect handling (which would re-resolve
 * DNS without our validation). Each redirect is fetched as a brand-new request through this same
 * function, so `resolveAndValidateRedirectTarget` + the custom `lookup` revalidate scheme,
 * credentials, hostname, and every resolved address again at each hop, capped at MAX_REDIRECTS.
 */

export type FetchedResource = {
  finalUrl: URL;
  status: number;
  contentType: string | null;
  body: Buffer;
  /** Raw X-Robots-Tag header, evaluated server-side and never forwarded to the client report. */
  robotsTag: string | null;
  /** Internal use only (redirect following); never forwarded to the client report. */
  location: string | null;
};

class CheckerFetchError extends Error {
  readonly code: "unsafe-destination" | "unreachable" | "timeout" | "too-large" | "invalid-response";
  constructor(code: CheckerFetchError["code"], message: string) {
    super(message);
    this.code = code;
  }
}

async function validatedLookup(hostname: string): Promise<LookupAddress[]> {
  let addresses: LookupAddress[];
  try {
    addresses = await dns.lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new CheckerFetchError("unreachable", "DNS resolution failed.");
  }
  if (addresses.length === 0) {
    throw new CheckerFetchError("unreachable", "DNS resolution returned no addresses.");
  }
  const safe = addresses.filter((a) => !isDisallowedAddress(a.address));
  if (safe.length === 0) {
    throw new CheckerFetchError("unsafe-destination", "The destination resolves only to disallowed addresses.");
  }
  return safe;
}

function performRequest(url: URL, deadlineAt: number): Promise<FetchedResource> {
  return new Promise((resolve, reject) => {
    const transport = url.protocol === "https:" ? httpsRequest : httpRequest;
    const budgetRemainingMs = deadlineAt - Date.now();
    const timeoutMs = Math.max(1, Math.min(REQUEST_TIMEOUT_MS, budgetRemainingMs));
    let settled = false;
    let responseStream: import("node:http").IncomingMessage | undefined;

    const finish = (result: FetchedResource) => {
      if (settled) return;
      settled = true;
      clearTimeout(deadlineTimer);
      resolve(result);
    };

    const fail = (error: CheckerFetchError) => {
      if (settled) return;
      settled = true;
      clearTimeout(deadlineTimer);
      responseStream?.destroy();
      req.destroy();
      reject(error);
    };

    const req = transport(
      {
        method: "GET",
        hostname: url.hostname,
        port: url.port ? Number(url.port) : url.protocol === "https:" ? 443 : 80,
        path: `${url.pathname}${url.search}`,
        headers: {
          "User-Agent": CHECKER_USER_AGENT,
          Accept: "text/html,application/manifest+json,image/*,*/*;q=0.5",
        },
        timeout: timeoutMs,
        // Custom lookup performs DNS resolution and address validation at connect time.
        // Node calls this with `options.all` set (Happy Eyeballs), which requires the
        // callback to receive an address array rather than a single (address, family) pair.
        lookup: (hostname, options, callback) => {
          const wantsAll = typeof options === "object" && options !== null && "all" in options && options.all === true;
          validatedLookup(hostname).then(
            (addrs) => {
              if (wantsAll) {
                callback(null, addrs.map((a) => ({ address: a.address, family: a.family })));
              } else {
                callback(null, addrs[0].address, addrs[0].family);
              }
            },
            (err: unknown) => callback(err instanceof Error ? err : new Error("lookup failed"), wantsAll ? [] : "", 4),
          );
        },
      },
      (res) => {
        responseStream = res;
        const status = res.statusCode ?? 0;
        const contentType = res.headers["content-type"] ?? null;
        const location = typeof res.headers["location"] === "string" ? res.headers["location"] : null;
        const robotsHeader = res.headers["x-robots-tag"];
        const robotsTag = Array.isArray(robotsHeader) ? robotsHeader.join(", ") : robotsHeader ?? null;
        const chunks: Buffer[] = [];
        let total = 0;
        const isRedirect = status >= 300 && status < 400 && location !== null;

        res.on("data", (chunk: Buffer) => {
          if (settled) return;
          total += chunk.length;
          if (total > MAX_RESPONSE_BYTES) {
            fail(new CheckerFetchError("too-large", "Response exceeded the maximum allowed size."));
            return;
          }
          if (!isRedirect) chunks.push(chunk);
        });
        res.on("end", () => {
          finish({ finalUrl: url, status, contentType, body: isRedirect ? Buffer.alloc(0) : Buffer.concat(chunks), robotsTag, location });
        });
        res.on("error", () => {
          fail(new CheckerFetchError("unreachable", "The response stream failed."));
        });
      },
    );

    const deadlineTimer = setTimeout(() => {
      fail(new CheckerFetchError("timeout", "The check exceeded its absolute deadline."));
    }, Math.max(1, budgetRemainingMs));
    deadlineTimer.unref?.();

    req.on("timeout", () => {
      fail(new CheckerFetchError("timeout", "The request timed out."));
    });
    req.on("error", () => {
      fail(new CheckerFetchError("unreachable", "The request could not be completed."));
    });
    req.end();
  });
}

/**
 * Fetches a single public URL, following up to MAX_REDIRECTS redirects, revalidating the target
 * (scheme, credentials, hostname, and every resolved address) at each hop, and enforcing a
 * per-response byte cap and a shared time budget. Throws `ApiError` on any safety or network
 * failure; never returns unsafe or partially-validated results.
 */
export async function fetchPublicResource(targetUrl: URL, deadlineAt: number): Promise<FetchedResource> {
  let currentUrl = targetUrl;
  let redirectCount = 0;

  for (;;) {
    const validatedCurrent = parseCheckerTargetUrl(currentUrl.toString());
    const literalAddress = currentUrl.hostname.replace(/^\[/, "").replace(/\]$/, "");
    if (!validatedCurrent.ok || (isIpLiteralHostname(currentUrl.hostname) && isDisallowedAddress(literalAddress))) {
      throw new ApiError(400, "BLOCKED_DESTINATION", "The destination is not an allowed public web address.");
    }
    const remaining = deadlineAt - Date.now();
    if (remaining <= 0) {
      throw new ApiError(504, "FETCH_TIMEOUT", "The check exceeded its time budget.");
    }

    let response: FetchedResource;
    try {
      response = await performRequest(currentUrl, deadlineAt);
    } catch (error) {
      if (error instanceof CheckerFetchError) {
        if (error.code === "unsafe-destination") {
          throw new ApiError(400, "BLOCKED_DESTINATION", "The destination is not a publicly routable address.");
        }
        if (error.code === "timeout") {
          throw new ApiError(504, "FETCH_TIMEOUT", "The request timed out.");
        }
        if (error.code === "too-large") {
          throw new ApiError(413, "RESPONSE_TOO_LARGE", "The response exceeded the maximum allowed size.");
        }
        throw new ApiError(502, "UNREACHABLE_TARGET", "The destination could not be reached.");
      }
      throw new ApiError(502, "UNREACHABLE_TARGET", "The destination could not be reached.");
    }

    if (response.status >= 300 && response.status < 400 && response.location) {
      redirectCount += 1;
      if (redirectCount > MAX_REDIRECTS) {
        throw new ApiError(502, "UNREACHABLE_TARGET", "Too many redirects.");
      }
      const validated = resolveAndValidateRedirectTarget(response.location, currentUrl);
      if (!validated.ok) {
        throw new ApiError(400, "BLOCKED_DESTINATION", "The redirect target is not an allowed destination.");
      }
      currentUrl = validated.url;
      continue;
    }

    return response;
  }
}
