import { describe, expect, it } from "vitest";
import { buildPublicPageMetadata, openGraphAlternateLocales, openGraphLocale } from "./metadata";

describe("openGraphLocale / openGraphAlternateLocales", () => {
  it("maps en/es to their underscore-territory Open Graph locale codes", () => {
    expect(openGraphLocale("en")).toBe("en_US");
    expect(openGraphLocale("es")).toBe("es_ES");
  });

  it("returns the other locale as the reciprocal alternate", () => {
    expect(openGraphAlternateLocales("en")).toEqual(["es_ES"]);
    expect(openGraphAlternateLocales("es")).toEqual(["en_US"]);
  });
});

describe("buildPublicPageMetadata", () => {
  const pathsByLocale = { en: "/checker", es: "/es/checker" };

  it("sets a reciprocal canonical/hreflang set with an x-default pointing at the English surface", () => {
    const metadata = buildPublicPageMetadata({
      locale: "es",
      path: "/es/checker",
      pathsByLocale,
      title: "t",
      description: "d",
      indexable: true,
    });

    expect(metadata.alternates?.canonical).toBe("/es/checker");
    expect(metadata.alternates?.languages).toEqual({
      "x-default": "/checker",
      en: "/checker",
      es: "/es/checker",
    });
  });

  it("marks indexable pages index,follow", () => {
    const metadata = buildPublicPageMetadata({ locale: "en", path: "/checker", pathsByLocale, title: "t", description: "d", indexable: true });
    expect(metadata.robots).toEqual({ index: true, follow: true });
  });

  it("marks non-indexable pages noindex,nofollow", () => {
    const metadata = buildPublicPageMetadata({ locale: "en", path: "/checker", pathsByLocale, title: "t", description: "d", indexable: false });
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it("sets a full Open Graph/Twitter payload — Next.js replaces rather than merges these nested objects between layout and page, so siteName/type/image must be repeated here", () => {
    const metadata = buildPublicPageMetadata({ locale: "en", path: "/checker", pathsByLocale, title: "t", description: "d", indexable: true });

    expect(metadata.openGraph).toMatchObject({
      title: "t",
      description: "d",
      url: "/checker",
      siteName: "FavForge",
      type: "website",
      locale: "en_US",
      alternateLocale: ["es_ES"],
    });
    expect(metadata.openGraph).toHaveProperty("images");

    expect(metadata.twitter).toMatchObject({ card: "summary_large_image", title: "t", description: "d" });
    expect(metadata.twitter).toHaveProperty("images");
  });
});
