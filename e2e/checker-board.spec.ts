import { test, expect, type Page } from "@playwright/test";
import { CHECK_ENDPOINT, checkerCopy, sampleMixedReport, samplePerfectReport } from "./fixtures/checker-copy";

const copy = checkerCopy.en;

const board = (page: Page) => page.getByRole("list", { name: "What we check" });
const pixels = (page: Page, state: string) => board(page).locator(`[data-pixel="${state}"]`);

async function check(page: Page, report: unknown) {
  await page.route(CHECK_ENDPOINT, (route) => route.fulfill({ contentType: "application/json", body: JSON.stringify(report) }));
  await page.getByLabel(copy.urlLabel).fill("https://example.com");
  await page.getByRole("button", { name: copy.submit }).click();
}

test("the board explains the checks, pulses while checking, then lights one pixel per check", async ({ page }) => {
  await page.goto(copy.path);
  await expect(board(page).getByRole("listitem")).toHaveCount(6);
  await expect(board(page)).toContainText("Open Graph text, a working share image, and a Twitter card.");
  await expect(pixels(page, "unlit")).toHaveCount(28);
  await expect(board(page).getByRole("link")).toHaveCount(0);

  const report = sampleMixedReport();
  let release = () => {};
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route(CHECK_ENDPOINT, async (route) => {
    await gate;
    await route.fulfill({ contentType: "application/json", body: JSON.stringify(report) });
  });
  await page.getByLabel(copy.urlLabel).fill("example.com");
  await page.getByRole("button", { name: copy.submit }).click();
  await expect(pixels(page, "checking")).toHaveCount(28);

  release();
  for (const severity of ["pass", "warning", "fail", "info"] as const) {
    await expect(pixels(page, severity)).toHaveCount(report.findings.filter((finding) => finding.severity === severity).length);
  }
  await expect(board(page).getByRole("link", { name: /Indexing.*3 of 3 points/ })).toBeVisible();
});

test("an area opens and focuses its details", async ({ page }) => {
  await page.goto(copy.path);
  await check(page, samplePerfectReport());

  const details = page.getByRole("button", { name: /Technical basics/ });
  await expect(details).toHaveAttribute("aria-expanded", "false");
  await board(page).getByRole("link", { name: /Technical basics/ }).focus();
  await page.keyboard.press("Enter");
  await expect(details).toHaveAttribute("aria-expanded", "true");
  await expect(details).toBeFocused();
  await expect(details).toBeInViewport();
  await expect(page).toHaveURL(/\/checker$/);
});

test("a fix leads to its details, even after they were closed", async ({ page }) => {
  await page.goto(copy.path);
  await check(page, sampleMixedReport());

  const details = page.getByRole("button", { name: /Title and description/ });
  await details.click();
  await expect(details).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("list", { name: copy.fixFirst }).getByRole("link", { name: copy.descriptionMissing }).click();
  await expect(details).toHaveAttribute("aria-expanded", "true");
  await expect(details).toBeFocused();
});

test("another site can be checked without leaving the report", async ({ page }) => {
  await page.goto(copy.path);
  await check(page, sampleMixedReport());
  await expect(page.getByRole("list", { name: copy.fixFirst })).toBeVisible();

  await page.getByRole("button", { name: copy.checkAnother }).click();
  await expect(page.getByLabel(copy.urlLabel)).toBeFocused();
  await page.unroute(CHECK_ENDPOINT);
  await check(page, samplePerfectReport());
  await expect(page.getByRole("heading", { name: "10 out of 10" })).toBeVisible();
  await expect(page.getByRole("list", { name: copy.fixFirst })).toHaveCount(0);
});

test("a failed check returns the board to unlit", async ({ page }) => {
  await page.goto(copy.path);
  await check(page, sampleMixedReport());
  await expect(pixels(page, "fail").first()).toBeVisible();

  await page.unroute(CHECK_ENDPOINT);
  await page.route(CHECK_ENDPOINT, (route) => route.abort());
  await page.getByRole("button", { name: copy.submit }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Couldn't reach FavForge" })).toBeVisible();
  await expect(pixels(page, "unlit")).toHaveCount(28);
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the result is complete at once", async ({ page }) => {
    await page.goto(copy.path);
    await check(page, samplePerfectReport());
    await expect(pixels(page, "pass").first()).toBeVisible();
    // The global reduced-motion rule keeps animations but makes them instant, so check how long they last, delay included.
    const longest = await page.evaluate(() => Math.max(0, ...document.getAnimations().map((animation) => Number(animation.effect?.getComputedTiming().endTime ?? 0))));
    expect(longest).toBeLessThan(1);
  });
});
