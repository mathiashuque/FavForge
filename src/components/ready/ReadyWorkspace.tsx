"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getResult, deleteResult, type FaviconResult } from "@/lib/results/store";
import { buildHeadCode, buildNextjsCode, TECHNOLOGIES, type Technology } from "@/lib/setup-guides";
import { generatorPath } from "@/lib/i18n/routes";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function ReadyWorkspace({ locale, resultId, dictionary }: { locale: Locale; resultId: string | undefined; dictionary: Dictionary }) {
  const [result, setResult] = useState<FaviconResult | null | undefined>(undefined);
  const [tab, setTab] = useState<Technology>("html");
  const [copyState, setCopyState] = useState<"" | "ok" | "error">("");
  useEffect(() => { (resultId ? getResult(resultId) : Promise.resolve(null)).then(setResult).catch(() => setResult(null)); }, [resultId]);
  if (result === undefined) return <p className="text-sm text-zinc-600">…</p>;
  if (!result) return <section className="rounded-2xl border border-zinc-200 bg-white p-6"><h1 className="text-xl font-semibold">{dictionary.ready.recoveryHeading}</h1><p className="mt-2 text-sm text-zinc-600">{dictionary.ready.recoveryDescription}</p><Link href={generatorPath(locale)} className="mt-5 inline-block font-medium underline">{dictionary.ready.startAnother}</Link></section>;
  const readyResult = result;
  const code = tab === "nextjs" ? buildNextjsCode(readyResult.output, readyResult.hasDark) : buildHeadCode(readyResult.output, readyResult.hasRegularSvg, readyResult.hasDark);
  const noCode = tab === "node-cli";
  async function download() { const url = URL.createObjectURL(readyResult.blob); const link = document.createElement("a"); link.href = url; link.download = readyResult.filename; link.click(); URL.revokeObjectURL(url); }
  async function copy() { try { if (!navigator.clipboard?.writeText) throw new Error(); await navigator.clipboard.writeText(code); setCopyState("ok"); } catch { setCopyState("error"); } }
  async function startAnother() { if (resultId) await deleteResult(resultId); }
  return <section className="mx-auto max-w-3xl space-y-6"><div><p className="font-mono text-xs font-semibold uppercase tracking-[.18em] text-orange-700">FavForge</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">{dictionary.ready.heading}</h1><p className="mt-3 text-zinc-600">{dictionary.ready.description}</p></div><button type="button" onClick={download} className="rounded-lg bg-zinc-950 px-4 py-3 text-sm font-semibold text-white focus-visible:ring-2">{dictionary.ready.download}</button><div role="tablist" aria-label={dictionary.ready.heading} className="flex gap-2 overflow-x-auto border-b border-zinc-200 pb-2">{TECHNOLOGIES.map((technology) => <button key={technology} role="tab" aria-selected={tab === technology} onClick={() => setTab(technology)} className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium ${tab === technology ? "bg-zinc-950 text-white" : "text-zinc-700"}`}>{dictionary.ready.tabs[technology]}</button>)}</div><div role="tabpanel" className="rounded-2xl border border-zinc-200 bg-white p-5"><ol className="list-decimal space-y-3 pl-5 text-sm text-zinc-700"><li>{dictionary.ready.steps[tab].placement}</li><li>{dictionary.ready.steps[tab].note}</li>{!noCode && <li>{dictionary.ready.steps[tab].note}</li>}</ol>{!noCode && <><pre className="mt-5 overflow-x-auto rounded-lg bg-zinc-950 p-4 text-xs text-zinc-50"><code>{code}</code></pre><button type="button" onClick={copy} className="mt-3 rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium">{dictionary.ready.copy}</button><p aria-live="polite" className="mt-2 text-xs">{copyState === "ok" ? dictionary.ready.copied : copyState === "error" ? dictionary.ready.copyError : ""}</p></>}<p className="mt-5 text-xs text-zinc-500">{dictionary.ready.platformNote}</p></div><Link href={generatorPath(locale)} onClick={startAnother} className="inline-block text-sm font-medium underline">{dictionary.ready.startAnother}</Link></section>;
}
