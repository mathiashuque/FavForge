/**
 * Single source of truth for how long a generated result (its stored assets, signed URLs,
 * and the browser-local result record that points at them) remains valid. Both the server
 * storage module and the browser result store import this constant; neither trusts an
 * expiry value supplied by the other side of the network boundary.
 */
export const RESULT_TTL_MS = 60 * 60 * 1000;
