"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { CheckerResult } from "@/components/checker/CheckerResult";
import { checkSite, type CheckResult } from "@/lib/api/check-client";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { CheckReport } from "@/lib/checker/report";

type CheckerState = { status: "idle" } | { status: "pending" } | { status: "error"; message: string } | { status: "success"; report: CheckReport };

type CheckerShellProps = { locale: Locale; dictionary: Dictionary };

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
  const { checker } = dictionary;
  const [url, setUrl] = useState("");
  const [state, setState] = useState<CheckerState>({ status: "idle" });
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.status === "pending") return;

    const trimmed = url.trim();
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : trimmed ? `https://${trimmed}` : "";
    if (!normalized) {
      setState({ status: "error", message: checker.form.urlInvalid });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState({ status: "pending" });
    const result = await checkSite(normalized, controller.signal);
    if (result.status === "aborted") return;
    if (result.status === "success") {
      setState({ status: "success", report: result.report });
      return;
    }
    setState({ status: "error", message: describeCheckError(result, checker) });
  }

  function handleCheckAnother() {
    setState({ status: "idle" });
    inputRef.current?.focus();
  }

  const pending = state.status === "pending";

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait" initial={false}>
        {state.status === "success" ? (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="motion-reduce:transition-none"
          >
            <CheckerResult report={state.report} locale={locale} dictionary={checker} onCheckAnother={handleCheckAnother} />
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="motion-reduce:transition-none max-w-xl"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-describedby="checker-url-help"
              className="rounded-2xl border border-zinc-200/80 bg-white/70 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6"
            >
              <label htmlFor="checker-url" className="block text-sm font-medium text-zinc-800">
                {checker.form.urlLabel}
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <div className="relative min-w-0 flex-1">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-[10px] font-semibold tracking-wide text-zinc-400 uppercase"
                  >
                    URL
                  </span>
                  <input
                    ref={inputRef}
                    id="checker-url"
                    name="url"
                    type="text"
                    inputMode="url"
                    autoComplete="url"
                    placeholder={checker.form.urlPlaceholder}
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                    className="w-full rounded-md border border-zinc-300 bg-white py-2 pr-3 pl-11 text-sm text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
                  />
                </div>
                <button
                  type="submit"
                  aria-busy={pending}
                  disabled={pending}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 py-2 text-sm font-semibold text-white shadow-sm outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <AnimatePresence initial={false}>
                    {pending && (
                      <motion.span
                        key="spinner"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
                        aria-hidden="true"
                      />
                    )}
                  </AnimatePresence>
                  {pending ? checker.form.submitting : checker.form.submit}
                </button>
              </div>
              <p id="checker-url-help" className="mt-2 text-xs text-zinc-500">
                {checker.form.urlHelp}
              </p>
              <div aria-live="polite" className="sr-only">
                {pending && checker.pendingAnnouncement}
              </div>
              <AnimatePresence initial={false}>
                {pending && (
                  <motion.div
                    key="scan"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    aria-hidden="true"
                    className="relative mt-4 h-1 overflow-hidden rounded-full bg-zinc-100 motion-reduce:hidden"
                  >
                    <motion.div
                      className="absolute inset-y-0 w-1/3 rounded-full bg-orange-500"
                      animate={{ left: ["-33%", "100%"] }}
                      transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
              <AnimatePresence initial={false}>
                {state.status === "error" && (
                  <motion.p
                    key="error"
                    role="alert"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="mt-3 text-sm font-medium text-red-700 motion-reduce:transition-none"
                  >
                    {state.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
