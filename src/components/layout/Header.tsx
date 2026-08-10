import { Container } from "@/components/layout/Container";

export function Header() {
  return (
    <header className="border-b border-zinc-200/80 bg-white/70">
      <Container className="flex h-16 items-center justify-between">
        <a href="#main" className="rounded-sm text-lg font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4">
          FavForge<span className="text-orange-600">.</span>
        </a>
        <nav aria-label="Primary navigation">
          <ul className="flex items-center gap-1 text-sm font-medium text-zinc-600">
            <li><a href="#checker" className="rounded-md px-3 py-2 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900">Checker</a></li>
            <li><a href="#github" className="rounded-md px-3 py-2 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900">GitHub</a></li>
          </ul>
        </nav>
      </Container>
    </header>
  );
}
