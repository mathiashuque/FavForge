import { isIP } from "node:net";

/**
 * URL parsing, normalization, and public-destination validation for the favicon checker.
 *
 * This module never performs any network I/O itself. It only classifies URLs and IP
 * addresses. DNS resolution and the actual bounded connection live in `fetcher.ts`, which
 * MUST call `isDisallowedAddress` on every resolved address before connecting and on every
 * redirect target before following it.
 */

export type UrlRejectionReason =
  | "invalid-url"
  | "unsupported-scheme"
  | "has-credentials"
  | "has-fragment-only-input"
  | "missing-hostname"
  | "unsupported-port";

export type UrlValidationResult = { ok: true; url: URL } | { ok: false; reason: UrlRejectionReason };

/**
 * Parses and validates a candidate target URL for the checker's initial request.
 * Rejects anything that is not an absolute http(s) URL without embedded credentials.
 * A URL fragment is stripped (fragments are never meaningful to a server) rather than rejected,
 * since browsers routinely include one; only reject if the remaining input has no other content.
 */
export function parseCheckerTargetUrl(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();
  if (trimmed.length === 0) return { ok: false, reason: "invalid-url" };

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { ok: false, reason: "invalid-url" };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, reason: "unsupported-scheme" };
  }
  if (url.username !== "" || url.password !== "") {
    return { ok: false, reason: "has-credentials" };
  }
  if (url.hostname.trim() === "") {
    return { ok: false, reason: "missing-hostname" };
  }
  const effectivePort = url.port || (url.protocol === "https:" ? "443" : "80");
  if (effectivePort !== "80" && effectivePort !== "443") {
    return { ok: false, reason: "unsupported-port" };
  }

  url.hash = "";
  return { ok: true, url };
}

/** Resolves a redirect `Location` header against the current URL and re-validates it in full. */
export function resolveAndValidateRedirectTarget(location: string, currentUrl: URL): UrlValidationResult {
  let resolved: URL;
  try {
    resolved = new URL(location, currentUrl);
  } catch {
    return { ok: false, reason: "invalid-url" };
  }
  return parseCheckerTargetUrl(resolved.toString());
}

// --- IP address classification -------------------------------------------------------------

const IPV4_DISALLOWED_RANGES: Array<{ base: number[]; prefix: number }> = [
  { base: [0, 0, 0, 0], prefix: 8 }, // "this" network
  { base: [10, 0, 0, 0], prefix: 8 }, // RFC1918
  { base: [100, 64, 0, 0], prefix: 10 }, // CGNAT
  { base: [127, 0, 0, 0], prefix: 8 }, // loopback
  { base: [169, 254, 0, 0], prefix: 16 }, // link-local
  { base: [172, 16, 0, 0], prefix: 12 }, // RFC1918
  { base: [192, 0, 0, 0], prefix: 24 }, // IETF protocol assignments
  { base: [192, 0, 2, 0], prefix: 24 }, // TEST-NET-1 (documentation)
  { base: [192, 88, 99, 0], prefix: 24 }, // 6to4 relay anycast
  { base: [192, 168, 0, 0], prefix: 16 }, // RFC1918
  { base: [198, 18, 0, 0], prefix: 15 }, // benchmarking
  { base: [198, 51, 100, 0], prefix: 24 }, // TEST-NET-2 (documentation)
  { base: [203, 0, 113, 0], prefix: 24 }, // TEST-NET-3 (documentation)
  { base: [224, 0, 0, 0], prefix: 4 }, // multicast
  { base: [240, 0, 0, 0], prefix: 4 }, // reserved
  { base: [255, 255, 255, 255], prefix: 32 }, // broadcast
];

function parseIPv4(address: string): number[] | null {
  const parts = address.split(".");
  if (parts.length !== 4) return null;
  const octets: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n > 255) return null;
    octets.push(n);
  }
  return octets;
}

function toUint32(octets: number[]): number {
  return ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
}

function ipv4InRange(octets: number[], range: { base: number[]; prefix: number }): boolean {
  const addrBits = toUint32(octets);
  const baseBits = toUint32(range.base);
  const maskBits = range.prefix === 0 ? 0 : (0xffffffff << (32 - range.prefix)) >>> 0;
  return (addrBits & maskBits) === (baseBits & maskBits);
}

function isDisallowedIPv4(address: string): boolean {
  const octets = parseIPv4(address);
  if (!octets) return true; // unparsable "IPv4" is treated as unsafe
  return IPV4_DISALLOWED_RANGES.some((range) => ipv4InRange(octets, range));
}

/** Expands an IPv6 address string to 8 groups of 16-bit numbers, handling `::` compression. */
function expandIPv6(address: string): number[] | null {
  let addr = address;
  const zoneIndex = addr.indexOf("%");
  if (zoneIndex !== -1) addr = addr.slice(0, zoneIndex);

  const doubleColonParts = addr.split("::");
  if (doubleColonParts.length > 2) return null;

  const parseGroups = (segment: string): number[] | null => {
    if (segment === "") return [];
    const groups = segment.split(":");
    const out: number[] = [];
    for (const g of groups) {
      if (g.includes(".")) {
        // trailing embedded IPv4
        const v4 = parseIPv4(g);
        if (!v4) return null;
        out.push((v4[0] << 8) | v4[1], (v4[2] << 8) | v4[3]);
        continue;
      }
      if (!/^[0-9a-fA-F]{1,4}$/.test(g)) return null;
      out.push(parseInt(g, 16));
    }
    return out;
  };

  if (doubleColonParts.length === 1) {
    const groups = parseGroups(doubleColonParts[0]);
    if (!groups || groups.length !== 8) return null;
    return groups;
  }

  const head = parseGroups(doubleColonParts[0]);
  const tail = parseGroups(doubleColonParts[1]);
  if (!head || !tail) return null;
  const missing = 8 - head.length - tail.length;
  if (missing < 0) return null;
  return [...head, ...new Array(missing).fill(0), ...tail];
}

function isDisallowedIPv6(address: string): boolean {
  const groups = expandIPv6(address);
  if (!groups) return true;

  const isZero = groups.every((g) => g === 0);
  if (isZero) return true; // ::  (unspecified)
  if (groups.slice(0, 7).every((g) => g === 0) && groups[7] === 1) return true; // ::1 loopback

  // IPv4-mapped ::ffff:a.b.c.d
  if (groups[0] === 0 && groups[1] === 0 && groups[2] === 0 && groups[3] === 0 && groups[4] === 0 && groups[5] === 0xffff) {
    const a = (groups[6] >> 8) & 0xff;
    const b = groups[6] & 0xff;
    const c = (groups[7] >> 8) & 0xff;
    const d = groups[7] & 0xff;
    return isDisallowedIPv4(`${a}.${b}.${c}.${d}`);
  }

  // Unique local addresses fc00::/7
  if ((groups[0] & 0xfe00) === 0xfc00) return true;
  // Link-local fe80::/10
  if ((groups[0] & 0xffc0) === 0xfe80) return true;
  // Multicast ff00::/8
  if ((groups[0] & 0xff00) === 0xff00) return true;
  // Documentation 2001:db8::/32
  if (groups[0] === 0x2001 && groups[1] === 0x0db8) return true;
  // 6to4 discouraged range not blocked broadly; only block clearly private space above.

  return false;
}

/** Returns true if the resolved (or literal) address must not be connected to. */
export function isDisallowedAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return isDisallowedIPv4(address);
  if (family === 6) return isDisallowedIPv6(address);
  return true; // not a literal IP address at all — caller passed something invalid
}

/** True when the hostname is itself a raw IP literal (v4 or v6, with optional brackets already stripped). */
export function isIpLiteralHostname(hostname: string): boolean {
  const stripped = hostname.replace(/^\[/, "").replace(/\]$/, "");
  return isIP(stripped) !== 0;
}
