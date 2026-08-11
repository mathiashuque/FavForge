import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { GENERATE_ENDPOINT, uploadViaKeyboard } from "./fixtures/actions";

const copy = localeCopy.en;

test("real generation, automatic download, and download-again", async ({ page }, testInfo) => {
  await page.goto(copy.generatorPath);
  await uploadViaKeyboard(page, svgFile());

  await page.getByLabel(copy.editor.regular.scale).fill("80");
  await page.getByLabel(copy.editor.regular.padding).fill("15");
  await page.getByLabel(copy.editor.regular.backgroundColor).fill("#00ff00");
  await page.getByLabel(copy.editor.regular.transparent).check();
  await expect(page.getByLabel(copy.editor.regular.scale)).toHaveValue("80");
  await expect(page.getByLabel(copy.editor.regular.padding)).toHaveValue("15");
  await expect(page.getByLabel(copy.editor.regular.transparent)).toBeChecked();

  let releaseHold = () => {};
  const holdUntil = new Promise<void>((resolve) => {
    releaseHold = resolve;
  });
  await page.route(GENERATE_ENDPOINT, async (route) => {
    await holdUntil;
    await route.continue();
  });

  const downloadPromise = page.waitForEvent("download");
  const generateButton = page.getByRole("button", { name: copy.editor.generate });
  await generateButton.click();

  const pendingButton = page.getByRole("button", { name: copy.editor.generating });
  await expect(pendingButton).toHaveAttribute("aria-busy", "true");
  await expect(pendingButton).toBeFocused();
  await expect(page.getByLabel(copy.editor.regular.scale)).toBeDisabled();
  await expect(page.getByLabel(copy.editor.regular.padding)).toBeDisabled();
  await expect(page.getByLabel(copy.editor.regular.transparent)).toBeDisabled();
  await expect(page.getByRole("button", { name: copy.editor.remove })).toBeDisabled();
  await expect(page.getByLabel(copy.editor.replace)).toBeDisabled();

  // Duplicate activation while pending must not start a second request.
  await pendingButton.click({ force: true });

  releaseHold();

  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("favforge-nextjs.zip");
  const savedPath = await download.path();
  expect(savedPath).not.toBeNull();
  const savedTarget = testInfo.outputPath("favforge-nextjs.zip");
  await download.saveAs(savedTarget);

  const fs = await import("node:fs/promises");
  const bytes = await fs.readFile(savedTarget);
  expect(bytes.length).toBeGreaterThan(0);
  expect(bytes[0]).toBe(0x50); // "P"
  expect(bytes[1]).toBe(0x4b); // "K"

  await expect(page.getByText(copy.generation.readyHeading, { exact: true })).toBeVisible();
  await expect(page.getByText(copy.generation.readmeNote)).toBeVisible();
  const downloadAgainLink = page.getByRole("link", { name: copy.generation.downloadAgain });
  await expect(downloadAgainLink).toBeVisible();

  for (const path of [
    "app/favicon.ico",
    "app/icon.png",
    "app/apple-icon.png",
    "public/icons/icon-192.png",
    "public/icons/icon-512.png",
    "public/icons/icon-maskable-512.png",
    "public/manifest.webmanifest",
    "README.md",
  ]) {
    await expect(page.getByText(path, { exact: true })).toBeVisible();
  }

  const secondDownloadPromise = page.waitForEvent("download");
  await downloadAgainLink.click();
  const secondDownload = await secondDownloadPromise;
  expect(secondDownload.suggestedFilename()).toBe("favforge-nextjs.zip");
  const secondPath = await secondDownload.path();
  expect(secondPath).not.toBeNull();
  const secondBytes = await fs.readFile(secondPath!);
  expect(secondBytes.length).toBeGreaterThan(0);

  await page.getByLabel(copy.editor.regular.padding).fill("5");
  await expect(page.getByText(copy.generation.readyHeading, { exact: true })).not.toBeVisible();
  await expect(downloadAgainLink).not.toBeVisible();
});
