import { test, expect } from "@playwright/test";
import { localeCopy } from "./fixtures/copy";
import { svgFile } from "./fixtures/files";
import { GENERATE_ENDPOINT, uploadViaKeyboard } from "./fixtures/actions";

const copy = localeCopy.en;

// Mocks the server storage boundary (the generation route's JSON response) rather than requiring
// a live Vercel Blob store or real signed URLs, per this feature's test policy.
const MOCK_RESULT = {
  assets: [
    { path: "favicon.ico", url: "https://blob.example.vercel-storage.com/results/mock-job/favicon.ico?token=mock1" },
    { path: "favicon-96x96.png", url: "https://blob.example.vercel-storage.com/results/mock-job/favicon-96x96.png?token=mock2" },
    { path: "apple-touch-icon.png", url: "https://blob.example.vercel-storage.com/results/mock-job/apple-touch-icon.png?token=mock3" },
    { path: "web-app-manifest/icon-192.png", url: "https://blob.example.vercel-storage.com/results/mock-job/web-app-manifest/icon-192.png?token=mock4" },
    { path: "web-app-manifest/icon-512.png", url: "https://blob.example.vercel-storage.com/results/mock-job/web-app-manifest/icon-512.png?token=mock5" },
    { path: "web-app-manifest/icon-maskable-512.png", url: "https://blob.example.vercel-storage.com/results/mock-job/web-app-manifest/icon-maskable-512.png?token=mock6" },
    { path: "site.webmanifest", url: "https://blob.example.vercel-storage.com/results/mock-job/site.webmanifest?token=mock7" },
  ],
  zipUrl: "https://blob.example.vercel-storage.com/results/mock-job/favforge-favicon-package.zip?token=mock-zip",
  expiresAt: Date.now() + 60 * 60 * 1000,
  hasDark: false,
  output: { basePath: "/", version: "", skipMetadataInjection: false },
};

test("ready workspace copies an AI installation prompt containing only the current mocked result's signed URLs", async ({ page, browserName }) => {
  await page.route(GENERATE_ENDPOINT, async (route) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ result: MOCK_RESULT }) });
  });

  if (browserName === "chromium") {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  }

  await page.goto(copy.generatorPath);
  await uploadViaKeyboard(page, svgFile());

  await page.getByRole("button", { name: copy.editor.generate }).click();
  await expect(page).toHaveURL(/result=/);

  const aiPromptButton = page.getByRole("button", { name: copy.ready.copyAiPrompt });
  await expect(aiPromptButton).toBeVisible();
  await aiPromptButton.click();
  await expect(page.getByText(copy.ready.aiPromptCopied)).toBeVisible();

  const aiClipboardText = browserName === "chromium" ? await page.evaluate(() => navigator.clipboard.readText()) : "";

  await expect(page.getByRole("heading", { name: copy.ready.manualHeading })).toBeVisible();
  await expect(page.getByRole("tablist")).toHaveCount(0);

  // The generic markup action keeps separate feedback from the AI prompt action.
  const copyMarkupButton = page.getByRole("button", { name: copy.ready.copyMarkup });
  await expect(copyMarkupButton).toBeVisible();
  await copyMarkupButton.click();
  await expect(page.getByText(copy.ready.markupCopied)).toBeVisible();

  if (browserName === "chromium") {
    for (const asset of MOCK_RESULT.assets) {
      expect(aiClipboardText).toContain(asset.url);
      expect(aiClipboardText).toContain(asset.path);
    }
    expect(aiClipboardText).toContain(MOCK_RESULT.zipUrl);
    // No other job's/result's URL shape should leak in — a same-origin sanity check against the mock.
    expect(aiClipboardText.match(/https:\/\/blob\.example\.vercel-storage\.com\/results\/[^/]+\//g)?.every((match) => match.includes("mock-job"))).toBe(
      true,
    );
  }

  // Signed URLs are never rendered visibly in the UI, only inside the copied prompt.
  await expect(page.getByText(MOCK_RESULT.zipUrl)).toHaveCount(0);
});
