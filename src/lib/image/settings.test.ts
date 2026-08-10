import { describe, expect, it } from "vitest";
import { iconSettingsSchema } from "./settings";

const valid = { scale: 100, padding: 10, background: "#ffffff", transparent: false };

describe("iconSettingsSchema", () => {
  it("accepts a valid settings object", () => {
    expect(iconSettingsSchema.safeParse(valid).success).toBe(true);
  });

  it("accepts boundary scale and padding values", () => {
    expect(iconSettingsSchema.safeParse({ ...valid, scale: 50, padding: 0 }).success).toBe(true);
    expect(iconSettingsSchema.safeParse({ ...valid, scale: 150, padding: 30 }).success).toBe(true);
  });

  it("rejects scale and padding just outside the range", () => {
    expect(iconSettingsSchema.safeParse({ ...valid, scale: 49 }).success).toBe(false);
    expect(iconSettingsSchema.safeParse({ ...valid, scale: 151 }).success).toBe(false);
    expect(iconSettingsSchema.safeParse({ ...valid, padding: -1 }).success).toBe(false);
    expect(iconSettingsSchema.safeParse({ ...valid, padding: 31 }).success).toBe(false);
  });

  it("rejects non-integer numbers", () => {
    expect(iconSettingsSchema.safeParse({ ...valid, scale: 100.5 }).success).toBe(false);
  });

  it("rejects a malformed background color", () => {
    expect(iconSettingsSchema.safeParse({ ...valid, background: "white" }).success).toBe(false);
    expect(iconSettingsSchema.safeParse({ ...valid, background: "#fff" }).success).toBe(false);
    expect(iconSettingsSchema.safeParse({ ...valid, background: "ffffff" }).success).toBe(false);
  });

  it("rejects coerced string numbers and booleans", () => {
    expect(iconSettingsSchema.safeParse({ ...valid, scale: "100" }).success).toBe(false);
    expect(iconSettingsSchema.safeParse({ ...valid, transparent: "false" }).success).toBe(false);
  });

  it("rejects missing keys", () => {
    const missingTransparent: Record<string, unknown> = { ...valid };
    delete missingTransparent.transparent;
    expect(iconSettingsSchema.safeParse(missingTransparent).success).toBe(false);
  });

  it("rejects unknown keys", () => {
    expect(iconSettingsSchema.safeParse({ ...valid, extra: true }).success).toBe(false);
  });
});
