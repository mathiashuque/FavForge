import type { ReactNode } from "react";

/** One preview context: a titled region separated from its neighbors by a divider. */
export function PreviewSection({ titleId, title, aside, children }: { titleId: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={titleId} className="border-t border-line py-7 first:border-t-0 first:pt-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 id={titleId} className="text-base font-semibold text-ink">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}
