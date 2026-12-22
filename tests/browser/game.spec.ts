import { test, expect, Page } from "@playwright/test";

const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" });
async function twice(page: Page, task: string) {
  const work = button(page, new RegExp("Work on " + task));
  await work.click();
  await page.waitForTimeout(210); // Distinct taps outside the duplicate-click guard.
  await work.click();
}
async function finish(page: Page, extra = false) {
  await twice(page, "Lab");
  await page
    .locator(".urgent")
    .getByRole("button", { name: /Handle/ })
    .click();
  if (extra) {
    await page.waitForTimeout(210);
    await page
      .getByRole("article", { name: /Jo needs/ })
      .getByRole("button", { name: /Handle/ })
      .click();
  }
  await twice(page, "Patch");
  await twice(page, "Club");
  await expect(page.getByText("Day saved!")).toBeVisible();
}

test("wins twice, compares real scores and ignores rapid duplicate actions", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await button(page, "Play").click();
  await finish(page);
  await expect(page.locator(".score")).toContainText("300");
  await button(page, "Same day again").click();
  await finish(page, true);
  await expect(page.getByRole("row", { name: "Score 300 315" })).toBeVisible();
  await button(page, "Same day again").click();
  await button(page, /Work on Lab/).dblclick();
  await expect(page.getByText("Min 1 / 12")).toBeVisible();
  expect(errors).toEqual([]);
});

test("phone can park the required message, retrieve it and win without storage", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 320, height: 640 },
    hasTouch: true,
    isMobile: true,
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("denied");
      },
    }),
  );
  await page.goto("/");
  await button(page, "Toggle theme").tap();
  await page.setViewportSize({ width: 375, height: 760 });
  await button(page, "Play").tap();
  await twice(page, "Lab");
  await expect(page.locator(".hint")).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: /Dismiss/ })).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".urgent").getByText("Later")).toBeInViewport({ ratio: 1 });
  await page.locator(".urgent").getByText("Later").tap();
  // Two distinct taps on the adjacent edges must both take effect.
  const later = button(page, /Later 1/);
  const inbox = button(page, /Inbox 1/);
  const left = (await inbox.boundingBox())!;
  const right = (await later.boundingBox())!;
  await page.touchscreen.tap(Math.ceil(right.x + 0.1), right.y + 22);
  await page.touchscreen.tap(Math.floor(left.x + left.width - 0.1), left.y + 22);
  await expect(inbox).toHaveAttribute("aria-pressed", "true");
  await later.tap();
  await page
    .locator(".urgent")
    .getByRole("button", { name: /Handle/ })
    .tap();
  await twice(page, "Patch");
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.setViewportSize({ width: 360, height: 740 });
  await twice(page, "Club");
  await expect(button(page, "Same day again")).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
  await page.close();
});

test("keyboard navigation, help, missed required reply and instant retry", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(button(page, "How to play")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  for (let i = 0; i < 5; i++) await page.keyboard.press("Tab");
  await expect(button(page, "Play")).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(button(page, /Wait/)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(button(page, /Work on Lab/)).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  for (let i = 0; i < 4; i++) await button(page, /Wait/).press("Enter");
  await expect(page.getByRole("heading", { name: "Deadline missed" })).toBeVisible();
  await expect(page.getByText(/Required reply · Mika/)).toBeVisible();
  await button(page, "Same day again").press("Enter");
  await expect(page.getByText("Min 0 / 12")).toBeVisible();
});

test("bad saved data falls back, pending generation cannot replace a started day", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("tabstorm:v1:remix", "{"));
  let release!: () => void;
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/scenario", async (route) => {
    await hold;
    await route.fulfill({ json: { source: "fallback", reason: "late response" } });
  });
  await page.goto("/");
  await button(page, "Remix my day").click();
  await button(page, "Load saved day").click();
  await expect(page.getByText("Built-in fallback")).toBeVisible();
  await button(page, "Use example").click();
  const pending = page.waitForRequest("**/api/scenario");
  await button(page, "Generate day").click();
  await pending;
  await expect(button(page, /Building day/)).toBeDisabled();
  await button(page, "Play a built-in challenge").click();
  release();
  await twice(page, "Lab");
  await expect(page.getByText("Min 2 / 18")).toBeVisible();
  await expect(page.getByText("late response")).toHaveCount(0);
});
