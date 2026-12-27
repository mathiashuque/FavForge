import { expect, type Locator, type Page } from "@playwright/test";
import { localeCopy } from "./copy";

export const GENERATE_ENDPOINT = "**/api/v1/generate";
export const DOWNLOAD_ENDPOINT = "https://mock.private.blob.vercel-storage.com/favforge-favicon-package.zip";

export function generationResult(overrides: Record<string, unknown> = {}) {
  return {
    assets: [
      { path: "favicon.ico", url: "https://downloads.example.test/favicon.ico" },
      { path: "favicon-96x96.png", url: "https://downloads.example.test/favicon-96x96.png" },
      { path: "apple-touch-icon.png", url: "https://downloads.example.test/apple-touch-icon.png" },
      { path: "web-app-manifest/icon-192.png", url: "https://downloads.example.test/icon-192.png" },
      { path: "web-app-manifest/icon-512.png", url: "https://downloads.example.test/icon-512.png" },
      { path: "web-app-manifest/icon-maskable-512.png", url: "https://downloads.example.test/icon-maskable-512.png" },
      { path: "site.webmanifest", url: "https://downloads.example.test/site.webmanifest" },
      { path: "README.md", url: "https://downloads.example.test/README.md" },
    ],
    zipUrl: DOWNLOAD_ENDPOINT,
    expiresAt: Date.now() + 60 * 60 * 1000,
    hasDark: false,
    output: { basePath: "/", version: "", skipMetadataInjection: false },
    ...overrides,
  };
}

export async function mockGenerationSuccess(page: Page, overrides: Record<string, unknown> = {}) {
  await page.route(GENERATE_ENDPOINT, (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ result: generationResult(overrides) }),
  }));
}

export async function mockPackageDownload(page: Page) {
  await page.route(DOWNLOAD_ENDPOINT, (route) => route.fulfill({
    status: 200,
    contentType: "application/zip",
    headers: { "Access-Control-Allow-Origin": "*", "Content-Disposition": 'attachment; filename="favforge-favicon-package.zip"' },
    body: Buffer.from([0x50, 0x4b, 0x03, 0x04]),
  }));
}

/** Focuses the dropzone, opens the native file chooser via keyboard, and selects the given in-memory file. */
export async function uploadViaKeyboard(
  page: Page,
  file: { name: string; mimeType: string; buffer: Buffer },
  locale: "en" | "es" = "en",
) {
  const dropzone = page.getByRole("button", { name: localeCopy[locale].uploadAriaLabel });
  await dropzone.focus();
  await expect(dropzone).toBeFocused();
  const input = dropzone.locator('input[type="file"]');
  await input.evaluate((element) => {
    element.addEventListener("click", (event) => {
      event.preventDefault();
      element.setAttribute("data-keyboard-activated", "true");
    }, { once: true });
  });
  await page.keyboard.press("Enter");
  await expect(input).toHaveAttribute("data-keyboard-activated", "true");
  await input.setInputFiles(file);
}

/** Expands a collapsed settings section (by its heading) unless it is already open. */
export async function openSection(scope: Page | Locator, heading: string) {
  const trigger = scope.getByRole("button", { name: heading });
  if ((await trigger.getAttribute("aria-expanded")) === "false") await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
}
