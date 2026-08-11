"use client";

import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { CheckerResult } from "@/components/checker/CheckerResult";
import { checkSite, type CheckResult } from "@/lib/api/check-client";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { CheckReport } from "@/lib/checker/report";

type CheckerState = { status: "idle" } | { status: "pending" } | { status: "error"; message: string } | { status: "success"; report: CheckReport };

type CheckerShellProps = { dictionary: Dictionary };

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

export function CheckerShell({ dictionary }: CheckerShellProps) {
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
      <div className="max-w-2xl">
        {state.status !== "success" && (
          <form onSubmit={handleSubmit} noValidate className="space-y-2" aria-describedby="checker-url-help">
            <label htmlFor="checker-url" className="block text-sm font-medium text-zinc-800">
              {checker.form.urlLabel}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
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
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
              />
              <button
                type="submit"
                aria-busy={pending}
                disabled={pending}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 py-2 text-sm font-semibold text-white shadow-sm outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {pending && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" aria-hidden="true" />}
                {pending ? checker.form.submitting : checker.form.submit}
              </button>
            </div>
            <p id="checker-url-help" className="text-xs text-zinc-500">
              {checker.form.urlHelp}
            </p>
            <div aria-live="polite" className="sr-only">
              {pending && checker.pendingAnnouncement}
            </div>
            {state.status === "error" && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {state.message}
              </p>
            )}
          </form>
        )}

        {state.status === "success" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="motion-reduce:transition-none">
            <CheckerResult report={state.report} dictionary={checker} onCheckAnother={handleCheckAnother} />
          </motion.div>
        )}
      </div>
    </MotionConfig>
  );
}
