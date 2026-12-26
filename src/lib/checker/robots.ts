import { MAX_ROBOTS_BYTES } from "./limits";

type RobotsRule = { allow: boolean; pattern: string };
export type RobotsGroup = { agents: string[]; rules: RobotsRule[] };
export type ParsedRobots = { groups: RobotsGroup[]; sitemaps: string[] };

const MAX_PATTERN_LENGTH = 2_000;
const VALUE_DIRECTIVES = new Set(["max-snippet", "max-image-preview", "max-video-preview", "unavailable_after"]);

export function parseRobotsTxt(body: Buffer): ParsedRobots {
  const text = body.subarray(0, MAX_ROBOTS_BYTES).toString("utf8").replace(/^\uFEFF/, "");
  const groups: RobotsGroup[] = [];
  const sitemaps: string[] = [];
  let current: RobotsGroup | undefined;

  for (const rawLine of text.split(/\r\n|\r|\n/)) {
    const line = rawLine.split("#", 1)[0];
    const separator = line.indexOf(":");
    if (separator < 0) continue;
    const field = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();

    if (field === "sitemap") {
      if (value) sitemaps.push(value.slice(0, 2_000));
    } else if (field === "user-agent") {
      // Consecutive user-agent lines share one group; a rule closes the agent list.
      if (!current || current.rules.length > 0) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
    } else if ((field === "allow" || field === "disallow") && current) {
      // An empty pattern matches nothing, but is still recorded because it ends the agent list.
      // Overlong patterns are dropped: truncating one would widen what it matches.
      const pattern = value.length > MAX_PATTERN_LENGTH ? "" : encodeNonAscii(value);
      current.rules.push({ allow: field === "allow", pattern });
    }
  }
  return { groups, sitemaps };
}

function encodeNonAscii(value: string): string {
  return value.replace(/[^\x00-\x7F]+/g, (chars) => encodeURIComponent(chars.toWellFormed()));
}

/** Matches literal segments in order. Avoids a generated RegExp because the pattern is untrusted. */
function matchesPattern(rawPattern: string, path: string): boolean {
  const anchored = rawPattern.endsWith("$");
  const [first, ...rest] = (anchored ? rawPattern.slice(0, -1) : rawPattern).split("*");
  if (!path.startsWith(first)) return false;
  const last = anchored ? rest.pop() : undefined;
  if (anchored && last === undefined) return path === first;

  let position = first.length;
  for (const segment of rest) {
    const found = path.indexOf(segment, position);
    if (found < 0) return false;
    position = found + segment.length;
  }
  return last === undefined || (path.length - last.length >= position && path.endsWith(last));
}

/** Applies Google's precedence: the most specific group, then the longest rule, then allow on a tie. */
export function isAllowedForGooglebot(robots: ParsedRobots, pathAndQuery: string): boolean {
  const specific = robots.groups.filter((group) => group.agents.includes("googlebot"));
  const groups = specific.length > 0 ? specific : robots.groups.filter((group) => group.agents.includes("*"));

  let best: RobotsRule | undefined;
  for (const rule of groups.flatMap((group) => group.rules)) {
    if (!rule.pattern || !matchesPattern(rule.pattern, pathAndQuery)) continue;
    if (!best || rule.pattern.length > best.pattern.length || (rule.pattern.length === best.pattern.length && rule.allow)) best = rule;
  }
  return best?.allow ?? true;
}

/** Reads a robots meta value or X-Robots-Tag header, ignoring directives aimed at other bots. */
export function hasNoindex(value: string): boolean {
  let appliesToGoogle = true;
  for (const token of value.toLowerCase().split(",")) {
    let directive = token.trim();
    const separator = directive.indexOf(":");
    if (separator >= 0) {
      const name = directive.slice(0, separator).trim();
      if (VALUE_DIRECTIVES.has(name)) continue;
      appliesToGoogle = name === "googlebot" || name === "robots";
      directive = directive.slice(separator + 1).trim();
    }
    if (appliesToGoogle && (directive === "noindex" || directive === "none")) return true;
  }
  return false;
}
