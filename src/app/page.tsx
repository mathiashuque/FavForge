import { EditorShell } from "@/components/editor/EditorShell";
import { Container } from "@/components/layout/Container";
import { Header } from "@/components/layout/Header";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Container className="py-12 sm:py-16">
          <section className="mb-9 max-w-2xl sm:mb-11">
            <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-orange-700">Favicon workspace</p>
            <h1 className="text-4xl font-semibold tracking-[-0.04em] text-zinc-950 sm:text-5xl">Forge the perfect favicon.</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 sm:text-lg">Upload one image, preview it everywhere, and export a favicon package ready for your web app.</p>
          </section>
          <EditorShell />
        </Container>
      </main>
    </>
  );
}
