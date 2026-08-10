import { expect, type Page } from "@playwright/test";
import { localeCopy } from "./copy";

export const GENERATE_ENDPOINT = "**/api/v1/generate";

/** Focuses the dropzone, opens the native file chooser via keyboard, and selects the given in-memory file. */
export async function uploadViaKeyboard(
  page: Page,
  file: { name: string; mimeType: string; buffer: Buffer },
  locale: "en" | "es" = "en",
) {
  const dropzone = page.getByRole("button", { name: localeCopy[locale].uploadAriaLabel });
  await dropzone.focus();
  await expect(dropzone).toBeFocused();
  const chooserPromise = page.waitForEvent("filechooser");
  await page.keyboard.press("Enter");
  const chooser = await chooserPromise;
  await chooser.setFiles(file);
}
