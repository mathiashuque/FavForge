"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { UrlCheckForm } from "@/components/checker/UrlCheckForm";
import { setPendingCheck } from "@/lib/checker-handoff";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { checkerPath } from "@/lib/i18n/routes";

/** Takes an address on the landing page; the checker page runs the check and shows the result. */
export function CheckerTeaser({ locale, dictionary }: { locale: Locale; dictionary: Dictionary["checker"]["form"] }) {
  const router = useRouter();
  const [url, setUrl] = useState("");

  function handleCheck(checkedUrl: string) {
    setPendingCheck(checkedUrl);
    router.push(checkerPath(locale));
  }

  return <UrlCheckForm dictionary={dictionary} action={checkerPath(locale)} value={url} onValueChange={setUrl} onCheck={handleCheck} />;
}
