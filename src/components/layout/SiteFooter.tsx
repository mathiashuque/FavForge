import { Container } from "@/components/layout/Container";
import type { Dictionary } from "@/lib/i18n/dictionaries";

/** Nine pixels that light up in a diagonal sweep while the portfolio link is hovered or focused. */
function PixelSpark() {
  return (
    <span aria-hidden="true" className="grid grid-cols-3 gap-px">
      {Array.from({ length: 9 }, (_, index) => (
        <span
          key={index}
          className="size-1 bg-edge transition-colors duration-200 group-hover:bg-ember group-focus-visible:bg-ember"
          style={{ transitionDelay: `${(Math.floor(index / 3) + (index % 3)) * 60}ms` }}
        />
      ))}
    </span>
  );
}

type SiteFooterProps = { dictionary: Dictionary["footer"] };

export function SiteFooter({ dictionary }: SiteFooterProps) {
  return (
    <footer className="mt-12 border-t border-line py-10">
      <Container className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
        <p className="font-display text-base font-semibold text-ink">
          FavForge<span className="text-ember">.</span>
        </p>
        <div className="max-w-md text-sm leading-6 text-muted">
          <p>{dictionary.description}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-1.5">
            {dictionary.credit}
            <a href="https://mathiashuque.dev" className="group inline-flex items-center gap-2 font-semibold text-ink">
              <span className="underline decoration-line decoration-2 underline-offset-4 transition-colors group-hover:decoration-ember">Mathias Huque</span>
              <PixelSpark />
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}
