function Frame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-4 text-center shadow-sm">
      <div className="grid size-9 place-items-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700">{children}</div>
      <p className="font-mono text-[10px] text-zinc-500">{label}</p>
    </div>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0 rotate-90 text-zinc-300 sm:rotate-0">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Decorative illustration of source → previews → package; the hero copy already states this in words. */
export function FlowVisual() {
  return (
    <div aria-hidden="true" className="flex flex-col items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 sm:flex-row">
      <Frame label="logo.svg">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <circle cx="9.5" cy="9.5" r="1.5" />
          <path d="M20 15l-4.5-4.5L6 19" />
        </svg>
      </Frame>
      <Arrow />
      <Frame label="previews">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 9h18" />
        </svg>
      </Frame>
      <Arrow />
      <Frame label="favforge-nextjs.zip">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
          <path d="M21 8l-9-5-9 5 9 5 9-5z" />
          <path d="M3 8v8l9 5 9-5V8" />
          <path d="M12 13v8" />
        </svg>
      </Frame>
    </div>
  );
}
