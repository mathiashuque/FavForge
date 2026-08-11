/**
 * Fraction of the icon canvas occupied by the artwork box on one axis, before
 * rounding: (1 - 2*padding/100) * (scale/100). Shared by every renderer — CSS
 * preview and server raster output — so they agree on where the artwork sits.
 * Can exceed 1 when scale is high and padding is low; callers must center and
 * clip against their own canvas rather than assume the box always fits.
 */
export function computeArtworkBoxFraction(padding: number, scale: number): number {
  const availableFraction = 1 - (2 * padding) / 100;
  return availableFraction * (scale / 100);
}

/**
 * Rounding rule: compute the artwork box in one pass — never round intermediate
 * padding/scale fractions — so browser preview and API output agree exactly:
 * artworkSize = round(targetSize * (1 - 2*padding/100) * (scale/100)), floored at 1px.
 */
export function computeArtworkBoxSize(targetSize: number, padding: number, scale: number): number {
  const rawSize = targetSize * computeArtworkBoxFraction(padding, scale);
  return Math.max(1, Math.round(rawSize));
}

export type AxisPlacement = { destStart: number; srcStart: number; length: number };

/**
 * Centers `artSize` within `canvasSize`, clipping whichever side(s) overflow
 * when artSize > canvasSize (e.g. high scale with low padding).
 */
export function computeAxisPlacement(canvasSize: number, artSize: number): AxisPlacement {
  const idealStart = Math.round((canvasSize - artSize) / 2);
  const srcStart = Math.max(0, -idealStart);
  const destStart = Math.max(0, idealStart);
  const length = Math.min(artSize - srcStart, canvasSize - destStart);
  return { destStart, srcStart, length };
}
