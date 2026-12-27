"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { buttonClass } from "@/components/ui/button";
import { PixelLoader } from "@/components/ui/PixelLoader";
import { buildAiInstallationPrompt } from "@/lib/ai-install-prompt";
import { buildFaviconMarkup } from "@/lib/favicon-markup";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { generatorPath } from "@/lib/i18n/routes";
import { deleteResult, getResult, type FaviconResult } from "@/lib/results/store";

type CopyState = "" | "ok" | "error";
type DownloadState = "idle" | "pending" | "error";

const linkClass = "font-medium text-ink underline decoration-edge underline-offset-4 transition-colors hover:decoration-ember";

/** Live region for a copy action; a check mark pops in on success. */
function CopyStatus({ state, success, failure }: { state: CopyState; success: string; failure: string }) {
  return (
    <p aria-live="polite" className={`flex min-h-5 items-center gap-2 text-sm font-medium ${state === "error" ? "text-bad" : "text-good"}`}>
      {state === "ok" && (
        <motion.svg
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          viewBox="0 0 10 10"
          shapeRendering="crispEdges"
          fill="currentColor"
          aria-hidden="true"
          className="size-3 shrink-0"
        >
          <path d="M8 1h2v2H8zM6 3h2v2H6zM4 5h2v2H4zM2 7h2v2H2zM0 5h2v2H0z" />
        </motion.svg>
      )}
      <span>{state === "ok" ? success : state === "error" ? failure : ""}</span>
    </p>
  );
}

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

  if (result === undefined) {
    return <p role="status" aria-live="polite" className="text-muted">{dictionary.ready.loading}</p>;
  }
  if (!result) {
    return (
      <section className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{dictionary.ready.recoveryHeading}</h1>
        <p className="mt-3 text-lg leading-8 text-muted">{dictionary.ready.recoveryDescription}</p>
        <Link href={generatorPath(locale)} className={`mt-7 ${buttonClass("primary", "lg")}`}>{dictionary.ready.startAnother}</Link>
      </section>
    );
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
    <section className="max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{dictionary.ready.heading}</h1>
      <p className="mt-3 text-lg leading-8 text-muted">{dictionary.ready.description}</p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button type="button" disabled={downloadState === "pending"} aria-busy={downloadState === "pending"} onClick={download} className={buttonClass("primary", "lg")}>
          {downloadState === "pending" && <PixelLoader />}
          {downloadState === "pending" ? dictionary.ready.downloading : dictionary.ready.download}
        </button>
        <button
          type="button"
          onClick={() => copy(buildAiInstallationPrompt({ locale, result: readyResult }), setAiCopyState)}
          className={buttonClass("secondary", "lg")}
        >
          {dictionary.ready.copyAiPrompt}
        </button>
      </div>
      <div className="mt-3">
        <p role="status" aria-live="polite" className="text-sm font-medium text-bad">{downloadState === "error" ? dictionary.ready.downloadError : ""}</p>
        <CopyStatus state={aiCopyState} success={dictionary.ready.aiPromptCopied} failure={dictionary.ready.aiPromptCopyError} />
      </div>
      <p className="mt-2 text-sm text-muted">{dictionary.ready.expiryNote}</p>
      {remainingMinutes <= 5 && (
        <p role="status" className="mt-2 text-sm font-medium text-warn">{dictionary.ready.expiresSoon.replace("{minutes}", String(remainingMinutes))}</p>
      )}

      <section aria-labelledby="manual-installation" className="mt-14 border-t border-line pt-8">
        <h2 id="manual-installation" className="text-2xl font-semibold text-ink">{dictionary.ready.manualHeading}</h2>
        <ol className="mt-5 list-decimal space-y-3 pl-5 leading-7 text-ink marker:font-semibold marker:text-ember">
          {dictionary.ready.manualSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="mt-6 leading-7 text-muted">{dictionary.ready.markupNote}</p>
        <pre tabIndex={0} className="mt-4 overflow-x-auto rounded-md border border-line bg-surface p-4 font-mono text-xs leading-6 text-ink">
          <code>{markup}</code>
        </pre>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" onClick={() => copy(markup, setMarkupCopyState)} className={buttonClass("secondary")}>
            {dictionary.ready.copyMarkup}
          </button>
          <CopyStatus state={markupCopyState} success={dictionary.ready.markupCopied} failure={dictionary.ready.markupCopyError} />
        </div>
        <p className="mt-6 text-sm text-muted">{dictionary.ready.platformNote}</p>
      </section>

      <Link href={generatorPath(locale)} onClick={startAnother} className={`mt-10 inline-block ${linkClass}`}>
        {dictionary.ready.startAnother}
      </Link>
    </section>
  );
}
