import { expect, test, type Page } from "@playwright/test";

// Regression: programmatic .focus() (open / mouseenter) must not paint a sticky highlight; only keyboard focus does.
const items = (page: Page) => page.locator(".mana-menu-item");
const bg = (page: Page) => items(page).evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor));
const TRANSPARENT = "rgba(0, 0, 0, 0)";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(items(page).first()).toBeVisible();
  await page.waitForTimeout(100); // the menu focuses its first item two frames after open
});

test("open by mouse: nothing highlighted", async ({ page }) => {
  await page.mouse.move(0, 0);
  expect(await bg(page)).toEqual(Array(await items(page).count()).fill(TRANSPARENT));
});

test("hover then leave: nothing sticks", async ({ page }) => {
  await items(page).last().hover();
  await page.mouse.move(0, 0);
  expect(await bg(page)).toEqual(Array(await items(page).count()).fill(TRANSPARENT));
});

test("open by keyboard: first item highlighted", async ({ page }) => {
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Menu", exact: true }).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  const [first, ...rest] = await bg(page);
  expect(first).not.toBe(TRANSPARENT);
  expect(rest).toEqual(Array(rest.length).fill(TRANSPARENT));
});
