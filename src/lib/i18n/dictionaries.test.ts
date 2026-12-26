import { describe, expect, it } from "vitest";
import { SEO_MESSAGE_KEYS } from "@/lib/checker/seo-rules";
import { getDictionary } from "./dictionaries";

describe("checker copy", () => {
  it.each(["en", "es"] as const)("has a %s message for every SEO finding", (locale) => {
    const { findings } = getDictionary(locale).checker.result;
    expect(SEO_MESSAGE_KEYS.filter((key) => !findings[key])).toEqual([]);
  });

  it("uses the same finding keys and placeholders in both languages", () => {
    const en = getDictionary("en").checker.result.findings;
    const es = getDictionary("es").checker.result.findings;
    const placeholders = (text: string | undefined) => (text?.match(/\{\w+\}/g) ?? []).sort();
    expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
    for (const key of Object.keys(en)) expect(placeholders(es[key]), key).toEqual(placeholders(en[key]));
  });
});
