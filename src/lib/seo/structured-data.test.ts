import { describe, expect, it } from "vitest";
import { buildWebApplicationJsonLd, serializeJsonLd } from "./structured-data";

describe("buildWebApplicationJsonLd", () => {
  it("omits url when no production SITE_URL is configured", () => {
    const data = buildWebApplicationJsonLd("en", "A description.", undefined);
    expect(data.url).toBeUndefined();
    expect(data).not.toHaveProperty("offers");
    expect(data).not.toHaveProperty("aggregateRating");
    expect(data).not.toHaveProperty("review");
  });

  it("builds an absolute canonical url from the configured SITE_URL", () => {
    const data = buildWebApplicationJsonLd("es", "Una descripción.", "https://favforge.example.com");
    expect(data.url).toBe("https://favforge.example.com/es");
    expect(data.inLanguage).toBe("es");
    expect(data.description).toBe("Una descripción.");
  });

  it("never invents an organization, price, or rating", () => {
    const data = buildWebApplicationJsonLd("en", "A description.", "https://favforge.example.com");
    const keys = Object.keys(data);
    expect(keys).toEqual(["@context", "@type", "name", "description", "applicationCategory", "inLanguage", "url"]);
  });
});

describe("serializeJsonLd", () => {
  it("escapes '<' so the payload cannot prematurely close its containing <script> tag", () => {
    const serialized = serializeJsonLd({ description: "</script><script>alert(1)</script>" });
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
  });

  it("round-trips as valid JSON", () => {
    const input = { a: 1, b: "two" };
    expect(JSON.parse(serializeJsonLd(input))).toEqual(input);
  });
});
