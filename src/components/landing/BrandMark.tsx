/** FavForge's own mark, same geometry as `scripts/generate-brand-assets.mjs`. Fixed colors: it is artwork, not interface. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={`outline-1 -outline-offset-1 outline-white/15 ${className}`}>
      <rect width="100" height="100" fill="#09090b" />
      <path d="M30 24h38v16H46v8h16v15H46v13H30z" fill="#ffffff" />
      <circle cx="74" cy="76" r="9" fill="#ea580c" />
    </svg>
  );
}
