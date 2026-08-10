import Image from "next/image";
import type { CSSProperties } from "react";
import type { IconSettings } from "@/types/favicon";

type PreviewArtworkProps = {
  imageUrl: string;
  settings: IconSettings;
  alt?: string;
  className?: string;
};

export function PreviewArtwork({ imageUrl, settings, alt = "", className = "" }: PreviewArtworkProps) {
  const style: CSSProperties = {
    backgroundColor: settings.transparent ? "transparent" : settings.background,
    padding: `${settings.padding}%`,
  };

  return (
    <span className={`relative block overflow-hidden ${settings.transparent ? "transparency-grid" : ""} ${className}`} style={style}>
      <span className="relative block size-full" style={{ transform: `scale(${settings.scale / 100})` }}>
        <Image src={imageUrl} alt={alt} fill unoptimized sizes="128px" className="object-contain" />
      </span>
    </span>
  );
}
