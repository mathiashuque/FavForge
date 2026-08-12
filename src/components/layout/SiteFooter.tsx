import { Container } from "@/components/layout/Container";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type SiteFooterProps = { dictionary: Dictionary["footer"] };

export function SiteFooter({ dictionary }: SiteFooterProps) {
  return (
    <footer className="border-t border-zinc-200 py-10">
      <Container className="flex flex-col items-center gap-2 text-center">
        <p className="text-sm font-semibold tracking-tight text-zinc-950">
          FavForge<span className="text-orange-600">.</span>
        </p>
        <p className="max-w-md text-xs text-zinc-500">{dictionary.description}</p>
      </Container>
    </footer>
  );
}
