import Image from "next/image";
import type { CSSProperties } from "react";
import type { IconSettings } from "@/types/favicon";
import { computeArtworkBoxFraction } from "@/lib/image/layout";

type PreviewArtworkProps = {
  imageUrl: string;
  settings: IconSettings;
  alt?: string;
  className?: string;
};

/**
 * The outer element is the fixed icon canvas (size and clipping owned by the caller
 * via `className`); the inner box is centered and sized to the padding/scale fraction
 * from `computeArtworkBoxFraction`, matching the server's artwork-box geometry so
 * previews never diverge from generated output — including when the box exceeds the
 * canvas and must clip symmetrically instead of overflowing the page.
 */
export function PreviewArtwork({ imageUrl, settings, alt = "", className = "" }: PreviewArtworkProps) {
  const canvasStyle: CSSProperties = {
    backgroundColor: settings.transparent ? "transparent" : settings.background,
  };
  const fractionPercent = `${computeArtworkBoxFraction(settings.padding, settings.scale) * 100}%`;
  const boxStyle: CSSProperties = { width: fractionPercent, height: fractionPercent };

  return (
    <span data-testid="preview-artwork-canvas" className={`relative block overflow-hidden ${settings.transparent ? "transparency-grid" : ""} ${className}`} style={canvasStyle}>
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[width,height] duration-150 ease-out" style={boxStyle}>
        <Image src={imageUrl} alt={alt} fill unoptimized sizes="128px" className="object-contain" />
      </span>
    </span>
  );
}
