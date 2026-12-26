import { test, expect, type Page } from "@playwright/test";
import {
  CHECK_ENDPOINT,
  checkerCopy,
  sampleBlockedReport,
  sampleClientRenderedReport,
  sampleMixedReport,
  samplePerfectReport,
} from "./fixtures/checker-copy";

const copy = checkerCopy.en;

async function submitWith(page: Page, status: number, body: unknown, locale: "en" | "es" = "en") {
  await page.route(CHECK_ENDPOINT, (route) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) }));
  await page.goto(checkerCopy[locale].path);
  await page.getByLabel(checkerCopy[locale].urlLabel).fill("https://example.com");
  await page.getByRole("button", { name: checkerCopy[locale].submit }).click();
}

test("a page that passes everything scores 10 with nothing to fix", async ({ page }) => {
  await submitWith(page, 200, samplePerfectReport());
  await expect(page.getByRole("heading", { name: "10 out of 10" })).toBeVisible();
  await expect(page.getByText("Good", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: copy.fixFirst })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Can Google index it\?.*3 of 3 points/ })).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("button", { name: copy.checkAnother })).toBeVisible();
});

test("a page with problems lists fixes and opens the sections that need work", async ({ page }) => {
  await submitWith(page, 200, sampleMixedReport());
  await expect(page.getByRole("list", { name: copy.fixFirst }).getByRole("listitem").first()).toHaveText(copy.descriptionMissing);
  await expect(page.getByRole("button", { name: /Title and description/ })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: /Technical basics/ })).toHaveAttribute("aria-expanded", "false");
});

test("favicon is one section with its groups, previews and generator link", async ({ page }) => {
  await submitWith(page, 200, sampleMixedReport());
  for (const name of ["Classic and SVG favicon", "Search readiness", "Apple Touch icon", "Web app manifest", "Previews"]) {
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  await expect(page.getByText("No preview available")).toHaveCount(4);
  await expect(page.getByRole("link", { name: copy.generatorLink })).toHaveAttribute("href", "/generator");
});

test("a page that blocks Google explains its capped score", async ({ page }) => {
  await submitWith(page, 200, sampleBlockedReport());
  await expect(page.getByRole("heading", { name: "3 out of 10" })).toBeVisible();
  await expect(page.getByText(/its score can't go above 3/)).toBeVisible();
});

test("a page that needs JavaScript shows its content as not scored", async ({ page }) => {
  await submitWith(page, 200, sampleClientRenderedReport());
  await expect(page.getByRole("button", { name: /Content and headings.*Not scored/ })).toBeVisible();
  await expect(page.getByText(/this check doesn't run JavaScript/)).toBeVisible();
});

test("pending state shows busy feedback and prevents double submission", async ({ page }) => {
  await page.goto(copy.path);
  let requestCount = 0;
  await page.route(CHECK_ENDPOINT, async (route) => {
    requestCount += 1;
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(samplePerfectReport()) });
  });

  await page.getByLabel(copy.urlLabel).fill("https://example.com");
  await page.getByRole("button", { name: copy.submit }).click();
  const busyButton = page.getByRole("button", { name: copy.submitting });
  await expect(busyButton).toHaveAttribute("aria-busy", "true");
  await busyButton.click({ force: true });

  await expect(page.getByRole("heading", { name: "10 out of 10" })).toBeVisible();
  expect(requestCount).toBe(1);
});

for (const [code, status, message] of [
  ["UNREACHABLE_TARGET", 502, copy.errorUnreachable],
  ["TARGET_ERROR_STATUS", 502, copy.errorStatus],
] as const) {
  test(`${code} is shown and the entered URL is preserved`, async ({ page }) => {
    await submitWith(page, status, { error: { code, message: "down", details: [] } });
    await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
    await expect(page.getByLabel(copy.urlLabel)).toHaveValue("https://example.com");
  });
}

test("sections can be toggled by keyboard", async ({ page }) => {
  await submitWith(page, 200, sampleMixedReport());
  const toggle = page.getByRole("button", { name: /Title and description/ });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
});

test("narrow viewport shows the result without horizontal scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await submitWith(page, 200, sampleMixedReport());
  await expect(page.getByRole("list", { name: copy.fixFirst })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("Spanish results are translated and use a decimal comma", async ({ page }) => {
  const report = sampleMixedReport();
  await submitWith(page, 200, report, "es");
  await expect(page.getByRole("heading", { name: `${String(report.score.value).replace(".", ",")} de 10` })).toBeVisible();
  await expect(page.getByRole("list", { name: checkerCopy.es.fixFirst })).toContainText(checkerCopy.es.descriptionMissing);
});
