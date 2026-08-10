import { describe, expect, it } from "vitest";
import { generatorPath, landingPath, surfacePath } from "./routes";

describe("landingPath", () => {
  it("leaves English unprefixed", () => {
    expect(landingPath("en")).toBe("/");
  });

  it("prefixes Spanish", () => {
    expect(landingPath("es")).toBe("/es");
  });
});

describe("generatorPath", () => {
  it("uses /generator for English", () => {
    expect(generatorPath("en")).toBe("/generator");
  });

  it("uses /es/generator for Spanish", () => {
    expect(generatorPath("es")).toBe("/es/generator");
  });
});

describe("surfacePath", () => {
  it("resolves the landing surface per locale", () => {
    expect(surfacePath("en", "landing")).toBe("/");
    expect(surfacePath("es", "landing")).toBe("/es");
  });

  it("resolves the generator surface per locale", () => {
    expect(surfacePath("en", "generator")).toBe("/generator");
    expect(surfacePath("es", "generator")).toBe("/es/generator");
  });
});
