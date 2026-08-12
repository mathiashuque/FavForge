import { describe, expect, it } from "vitest";
import { exceedsTotalUploadBudget } from "./file-validation";
import { MAX_TOTAL_UPLOAD_BYTES } from "./limits";

describe("aggregate upload validation", () => {
  it("accepts multiple files exactly at the total budget and rejects one byte over", () => {
    const first = new File([new Uint8Array(MAX_TOTAL_UPLOAD_BYTES / 2)], "first.png", { type: "image/png" });
    const exact = new File([new Uint8Array(MAX_TOTAL_UPLOAD_BYTES / 2)], "exact.png", { type: "image/png" });
    const over = new File([new Uint8Array(MAX_TOTAL_UPLOAD_BYTES / 2 + 1)], "over.png", { type: "image/png" });
    expect(exceedsTotalUploadBudget([first, exact])).toBe(false);
    expect(exceedsTotalUploadBudget([first, over])).toBe(true);
  });
});
