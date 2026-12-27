"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { initiallyOpenAreas } from "@/components/checker/areas";
import { CheckBoard } from "@/components/checker/CheckBoard";
import { CheckerResult } from "@/components/checker/CheckerResult";
import { fillTemplate, formatPoints } from "@/components/checker/report-text";
import { ScoreCard } from "@/components/checker/ScoreCard";
import { UrlCheckForm } from "@/components/checker/UrlCheckForm";
import { checkSite, type CheckResult } from "@/lib/api/check-client";
import { takePendingCheck } from "@/lib/checker-handoff";
import type { CheckReport, SectionId } from "@/lib/checker/report";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { checkerPath } from "@/lib/i18n/routes";

type CheckerState = { status: "idle" } | { status: "pending" } | { status: "error"; message: string } | { status: "success"; report: CheckReport };

type CheckerShellProps = { locale: Locale; dictionary: Dictionary["checker"] };

const EASE = [0.2, 0.7, 0.2, 1] as const;

function describeCheckError(result: Exclude<CheckResult, { status: "success" } | { status: "aborted" }>, dictionary: Dictionary["checker"]) {
  if (result.status === "api-error") {
    if (result.code in dictionary.errors) {
      return dictionary.errors[result.code as keyof typeof dictionary.errors];
    }
    return dictionary.errors.INTERNAL_ERROR;
  }
  if (result.status === "network-error") return dictionary.errors.network;
  return dictionary.errors.invalidResponse;
}

export function CheckerShell({ locale, dictionary }: CheckerShellProps) {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<CheckerState>({ status: "idle" });
  const [openAreas, setOpenAreas] = useState<SectionId[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // The CSS reduced-motion rule does not reach Motion's fades, so they are switched off here.
  const reduceMotion = useReducedMotion();

  const runCheck = useCallback(
    async (checkedUrl: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setState({ status: "pending" });
      const result = await checkSite(checkedUrl, controller.signal);
      if (result.status === "aborted") return;
      if (result.status === "success") {
        setOpenAreas(initiallyOpenAreas(result.report));
        setState({ status: "success", report: result.report });
        return;
      }
      setState({ status: "error", message: describeCheckError(result, dictionary) });
    },
    [dictionary],
  );

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    // Deferred so that React's development-only double mount cancels the first read instead of losing the address.
    const timer = window.setTimeout(() => {
      const pendingUrl = takePendingCheck();
      if (!pendingUrl) return;
      setUrl(pendingUrl);
      void runCheck(pendingUrl);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [runCheck]);

  function setAreaOpen(area: SectionId, open: boolean) {
    setOpenAreas((current) => (open ? [...new Set([...current, area])] : current.filter((id) => id !== area)));
  }

  /** Opens an area's details and moves there, for pointer and keyboard alike. */
  function selectArea(area: SectionId) {
    setAreaOpen(area, true);
    const section = document.getElementById(`checker-area-${area}`);
    section?.querySelector("button")?.focus({ preventScroll: true });
    // Motion measures the opening section on the next frame and restores the scroll position, which would cancel a scroll started now.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => section?.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" }));
    });
  }

  function handleCheckAnother() {
    inputRef.current?.focus();
    inputRef.current?.select();
  }

  const pending = state.status === "pending";
  const report = state.status === "success" ? state.report : null;

  return (
    <div>
      <UrlCheckForm
        dictionary={dictionary.form}
        action={checkerPath(locale)}
        value={url}
        onValueChange={setUrl}
        onCheck={runCheck}
        pending={pending}
        error={state.status === "error" ? state.message : null}
        inputRef={inputRef}
      />
      <p role="status" className="sr-only">
        {pending && dictionary.pendingAnnouncement}
        {report && `${fillTemplate(dictionary.result.outOfTen, { score: formatPoints(report.score.value, locale) })}, ${dictionary.result.band[report.score.band]}`}
      </p>

      {/* Fades without animating its height: a growing block would move the details while the page scrolls to them. */}
      {report && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={reduceMotion ? { duration: 0 } : { duration: 0.4, ease: EASE }} className="mt-14">
          <ScoreCard report={report} locale={locale} dictionary={dictionary} onSelectArea={selectArea} />
        </motion.div>
      )}

      <div className="mt-14">
        <CheckBoard pending={pending} report={report} locale={locale} dictionary={dictionary} onSelectArea={selectArea} />
      </div>

      {report && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={reduceMotion ? { duration: 0 } : { duration: 0.4, delay: 0.3, ease: EASE }} className="mt-14">
          <CheckerResult
            report={report}
            locale={locale}
            dictionary={dictionary}
            openAreas={openAreas}
            onAreaOpenChange={setAreaOpen}
            onCheckAnother={handleCheckAnother}
          />
        </motion.div>
      )}
    </div>
  );
}
