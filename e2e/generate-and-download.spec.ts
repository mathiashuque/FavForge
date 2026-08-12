import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { GENERATE_ENDPOINT, mockPackageDownload, uploadViaKeyboard } from "./fixtures/actions";

const copy = localeCopy.en;

test("generation stores the JSON result, opens the ready workspace, and downloads the universal package", async ({ page }) => {
  await page.goto(copy.generatorPath);
  await uploadViaKeyboard(page, svgFile());

  await page.getByLabel(copy.editor.regular.scale).fill("80");
  await page.getByLabel(copy.editor.regular.padding).fill("15");

  let releaseHold = () => {};
  const holdUntil = new Promise<void>((resolve) => { releaseHold = resolve; });
  await page.route(GENERATE_ENDPOINT, async (route) => {
    await holdUntil;
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ result: {
      assets: [{ path: "favicon.ico", url: "https://downloads.example.test/favicon.ico" }],
      zipUrl: "https://mock.private.blob.vercel-storage.com/favforge-favicon-package.zip",
      expiresAt: Date.now() + 60 * 60 * 1000,
      hasDark: false,
      output: { basePath: "/", version: "", skipMetadataInjection: false },
    } }) });
  });
  await mockPackageDownload(page);

  const generateButton = page.getByRole("button", { name: copy.editor.generate });
  await generateButton.click();
  const pendingButton = page.getByRole("button", { name: copy.editor.generating });
  await expect(pendingButton).toHaveAttribute("aria-busy", "true");
  await expect(pendingButton).toBeFocused();
  await expect(page.getByLabel(copy.editor.regular.scale)).toBeDisabled();
  await pendingButton.click({ force: true });
  releaseHold();

  await expect(page).toHaveURL(/\/your-favicon-is-ready\?result=/);
  await expect(page.getByRole("heading", { name: copy.ready.heading })).toBeVisible();
  await expect(page.getByRole("heading", { name: copy.ready.manualHeading })).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: copy.ready.download }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("favforge-favicon-package.zip");
});
