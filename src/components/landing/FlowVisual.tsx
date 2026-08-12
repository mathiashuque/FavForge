import { RevealItem } from "@/components/motion/Reveal";

function Tile({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex w-full flex-col items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-4 text-center shadow-sm">
      <div className="grid size-9 place-items-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700">{children}</div>
      <p className="font-mono text-[10px] text-zinc-500">{label}</p>
    </div>
  );
}

function Connector() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0 rotate-90 text-zinc-300 sm:rotate-0">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

const SOURCE_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <circle cx="9.5" cy="9.5" r="1.5" />
    <path d="M20 15l-4.5-4.5L6 19" />
  </svg>
);

const PACKAGE_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
    <path d="M21 8l-9-5-9 5 9 5 9-5z" />
    <path d="M3 8v8l9 5 9-5V8" />
    <path d="M12 13v8" />
  </svg>
);

const CONTEXT_ICONS = [
  // Browser tab
  <svg key="tab" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 9h18" />
  </svg>,
  // Search result
  <svg key="search" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4">
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M20 20l-4.3-4.3" />
  </svg>,
  // iOS home screen icon
  <svg key="ios" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4">
    <rect x="4" y="4" width="16" height="16" rx="5" />
  </svg>,
  // Android home screen icon
  <svg key="android" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4">
    <circle cx="12" cy="12" r="8" />
  </svg>,
];

/** Decorative illustration of one source image reaching browser, search, and home-screen contexts, then a downloadable package; the hero copy already states this in words. */
export function FlowVisual() {
  return (
    <div aria-hidden="true" className="bg-grid-faint flex flex-col items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 sm:flex-row">
      <RevealItem className="w-full sm:flex-1">
        <Tile label="logo.svg">{SOURCE_ICON}</Tile>
      </RevealItem>
      <RevealItem className="shrink-0">
        <Connector />
      </RevealItem>
      <RevealItem className="w-full sm:flex-1">
        <div className="flex w-full flex-col items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-4 text-center shadow-sm">
          <div className="grid grid-cols-2 gap-1.5">
            {CONTEXT_ICONS.map((icon, index) => (
              <div key={index} className="grid size-7 place-items-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-700">
                {icon}
              </div>
            ))}
          </div>
          <p className="font-mono text-[10px] text-zinc-500">contexts</p>
        </div>
      </RevealItem>
      <RevealItem className="shrink-0">
        <Connector />
      </RevealItem>
      <RevealItem className="w-full sm:flex-1">
        <Tile label="favforge-favicon-package.zip">{PACKAGE_ICON}</Tile>
      </RevealItem>
    </div>
  );
}
