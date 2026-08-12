"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buildAiInstallationPrompt } from "@/lib/ai-install-prompt";
import { buildFaviconMarkup } from "@/lib/favicon-markup";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { generatorPath } from "@/lib/i18n/routes";
import { deleteResult, getResult, type FaviconResult } from "@/lib/results/store";

type CopyState = "" | "ok" | "error";
type DownloadState = "idle" | "pending" | "error";

export function ReadyWorkspace({ locale, resultId, dictionary }: { locale: Locale; resultId: string | undefined; dictionary: Dictionary }) {
  const [result, setResult] = useState<FaviconResult | null | undefined>(undefined);
  const [now, setNow] = useState(() => Date.now());
  const [markupCopyState, setMarkupCopyState] = useState<CopyState>("");
  const [aiCopyState, setAiCopyState] = useState<CopyState>("");
  const [downloadState, setDownloadState] = useState<DownloadState>("idle");

  useEffect(() => {
    (resultId ? getResult(resultId) : Promise.resolve(null)).then(setResult).catch(() => setResult(null));
  }, [resultId]);

  useEffect(() => {
    if (!result) return;
    const expire = () => {
      const current = Date.now();
      setNow(current);
      if (current >= result.expiresAt) setResult(null);
    };
    const expiryTimer = window.setTimeout(expire, Math.max(0, result.expiresAt - Date.now()));
    const countdownTimer = window.setInterval(expire, 30_000);
    return () => {
      window.clearTimeout(expiryTimer);
      window.clearInterval(countdownTimer);
    };
  }, [result]);

  if (result === undefined) return <p role="status" aria-live="polite" className="text-sm text-zinc-600">{dictionary.ready.loading}</p>;
  if (!result) {
    return <section className="rounded-2xl border border-zinc-200 bg-white p-6"><h1 className="text-xl font-semibold">{dictionary.ready.recoveryHeading}</h1><p className="mt-2 text-sm text-zinc-600">{dictionary.ready.recoveryDescription}</p><Link href={generatorPath(locale)} className="mt-5 inline-block font-medium underline">{dictionary.ready.startAnother}</Link></section>;
  }

  const readyResult = result;
  const remainingMinutes = Math.max(1, Math.ceil((readyResult.expiresAt - now) / 60_000));
  const markup = buildFaviconMarkup(readyResult.output, readyResult.hasDark);

  async function download() {
    if (downloadState === "pending") return;
    setDownloadState("pending");
    try {
      const response = await fetch(readyResult.zipUrl, { credentials: "omit", referrerPolicy: "no-referrer" });
      if (!response.ok) throw new Error("Package download failed");
      const objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "favforge-favicon-package.zip";
      link.rel = "noopener";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
      setDownloadState("idle");
    } catch {
      setDownloadState("error");
    }
  }

  async function copy(text: string, setState: (state: CopyState) => void) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error();
      await navigator.clipboard.writeText(text);
      setState("ok");
    } catch {
      setState("error");
    }
  }

  async function startAnother() {
    if (resultId) await deleteResult(resultId);
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div><p className="font-mono text-xs font-semibold uppercase tracking-[.18em] text-orange-700">FavForge</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">{dictionary.ready.heading}</h1><p className="mt-3 text-zinc-600">{dictionary.ready.description}</p></div>
      <div className="flex flex-wrap items-center gap-3"><button type="button" disabled={downloadState === "pending"} aria-busy={downloadState === "pending"} onClick={download} className="rounded-lg bg-zinc-950 px-4 py-3 text-sm font-semibold text-white focus-visible:ring-2 disabled:cursor-wait disabled:opacity-60">{downloadState === "pending" ? dictionary.ready.downloading : dictionary.ready.download}</button><button type="button" onClick={() => copy(buildAiInstallationPrompt({ locale, result: readyResult }), setAiCopyState)} className="rounded-lg border border-zinc-300 px-4 py-3 text-sm font-semibold text-zinc-800 focus-visible:ring-2">{dictionary.ready.copyAiPrompt}</button></div>
      <p role="status" aria-live="polite" className="text-xs font-medium text-red-700">{downloadState === "error" ? dictionary.ready.downloadError : ""}</p>
      <p aria-live="polite" className="text-xs">{aiCopyState === "ok" ? dictionary.ready.aiPromptCopied : aiCopyState === "error" ? dictionary.ready.aiPromptCopyError : ""}</p>
      <p className="text-xs text-zinc-500">{dictionary.ready.expiryNote}</p>
      {remainingMinutes <= 5 && <p role="status" className="text-xs font-medium text-amber-700">{dictionary.ready.expiresSoon.replace("{minutes}", String(remainingMinutes))}</p>}
      <section aria-labelledby="manual-installation" className="rounded-2xl border border-zinc-200 bg-white p-5"><h2 id="manual-installation" className="text-lg font-semibold">{dictionary.ready.manualHeading}</h2><ol className="mt-4 list-decimal space-y-3 pl-5 text-sm text-zinc-700">{dictionary.ready.manualSteps.map((step) => <li key={step}>{step}</li>)}</ol><p className="mt-5 text-sm text-zinc-600">{dictionary.ready.markupNote}</p><pre className="mt-4 overflow-x-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-50"><code>{markup}</code></pre><button type="button" onClick={() => copy(markup, setMarkupCopyState)} className="mt-3 rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium">{dictionary.ready.copyMarkup}</button><p aria-live="polite" className="mt-2 text-xs">{markupCopyState === "ok" ? dictionary.ready.markupCopied : markupCopyState === "error" ? dictionary.ready.markupCopyError : ""}</p><p className="mt-5 text-xs text-zinc-500">{dictionary.ready.platformNote}</p></section>
      <Link href={generatorPath(locale)} onClick={startAnother} className="inline-block text-sm font-medium underline">{dictionary.ready.startAnother}</Link>
    </section>
  );
}
