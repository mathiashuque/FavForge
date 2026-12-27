/**
 * Carries an address from the landing page to the checker page across a client-side navigation.
 * Kept in memory rather than in the URL: it stays out of browser history and server logs, and
 * no link can start a check by itself.
 */
let pendingUrl: string | null = null;

export function setPendingCheck(url: string) {
  pendingUrl = url;
}

/** Returns the pending address once, then forgets it. */
export function takePendingCheck(): string | null {
  const url = pendingUrl;
  pendingUrl = null;
  return url;
}
