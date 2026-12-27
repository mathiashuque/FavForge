"use client";

import { useState, type FormEvent, type Ref } from "react";
import { motion } from "motion/react";
import { buttonClass } from "@/components/ui/button";
import { PixelLoader } from "@/components/ui/PixelLoader";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type UrlCheckFormProps = {
  dictionary: Dictionary["checker"]["form"];
  /** Checker page; also where the browser goes if the form is submitted before scripts load. */
  action: string;
  value: string;
  onValueChange: (value: string) => void;
  /** Receives a non-empty address with a scheme. */
  onCheck: (url: string) => void;
  pending?: boolean;
  error?: string | null;
  inputRef?: Ref<HTMLInputElement>;
};

function withScheme(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function UrlCheckForm({ dictionary, action, value, onValueChange, onCheck, pending = false, error, inputRef }: UrlCheckFormProps) {
  const [isEmpty, setIsEmpty] = useState(false);
  const message = isEmpty ? dictionary.urlInvalid : error;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const url = withScheme(value);
    setIsEmpty(!url);
    if (url) onCheck(url);
  }

  return (
    // The input has no `name`, so a submit before scripts load never puts the address in the URL.
    <form action={action} onSubmit={handleSubmit} noValidate className="max-w-3xl">
      <label htmlFor="checker-url" className="block text-sm font-medium text-ink">
        {dictionary.urlLabel}
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          ref={inputRef}
          id="checker-url"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={dictionary.urlPlaceholder}
          value={value}
          aria-invalid={Boolean(message)}
          aria-describedby={message ? "checker-url-help checker-url-error" : "checker-url-help"}
          onChange={(event) => onValueChange(event.target.value)}
          className={`min-w-0 flex-1 scroll-mt-28 rounded-md border bg-surface px-4 py-3.5 text-lg text-ink transition-colors placeholder:text-muted ${message ? "border-bad" : "border-edge hover:border-ink"}`}
        />
        <button type="submit" aria-busy={pending} disabled={pending} className={`shrink-0 sm:min-w-36 ${buttonClass("primary", "lg")}`}>
          {pending && <PixelLoader />}
          {pending ? dictionary.submitting : dictionary.submit}
        </button>
      </div>
      <p id="checker-url-help" className="mt-3 text-sm text-muted">{dictionary.urlHelp}</p>
      {message && (
        <motion.p
          key={message}
          id="checker-url-error"
          role="alert"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
          className="mt-3 text-sm font-medium text-bad"
        >
          {message}
        </motion.p>
      )}
    </form>
  );
}
