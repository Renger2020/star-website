import { expect, test } from "@playwright/test";

test("生日查星座即时反馈", async ({ page }) => {
  await page.goto("/birthday", { waitUntil: "networkidle" });
  const result = page.locator("[aria-live='polite']");

  await page.locator("select").first().selectOption("8");
  await page.locator("select").nth(1).selectOption("8");
  await expect(result.locator("h2")).toHaveText("狮子座");

  await page.locator("select").first().selectOption("3");
  await page.locator("select").nth(1).selectOption("21");
  await expect(result.locator("h2")).toHaveText("白羊座");
  await expect(result).toContainText("交界日");
});

test("换月后超范围的日期被清空", async ({ page }) => {
  await page.goto("/birthday", { waitUntil: "networkidle" });
  const daySelect = page.locator("select").nth(1);

  await page.locator("select").first().selectOption("1");
  await daySelect.selectOption("31");
  await expect(daySelect).toHaveValue("31");

  await page.locator("select").first().selectOption("2");
  await expect(daySelect).toHaveValue("");
});

test("运势页日期切换", async ({ page }) => {
  await page.goto("/horoscope/aries", { waitUntil: "domcontentloaded" });
  await expect(page.locator("main [role='meter']")).toHaveCount(5);

  await page.getByRole("link", { name: /本周/ }).click();
  await page.waitForURL("**/horoscope/aries/week");
  await expect(page.locator("main h1").first()).toContainText("本周运势");
  await expect(page.locator("main")).toContainText("周一 – ");

  await page.goto("/horoscope/aries", { waitUntil: "domcontentloaded" });
  await page.getByRole("link", { name: /明天/ }).click();
  await page.waitForURL(/\/horoscope\/aries\/\d{4}-\d{2}-\d{2}$/);
});

test("超出窗口的日期重定向回今日页", async ({ page }) => {
  await page.goto("/horoscope/aries/2030-01-01", { waitUntil: "networkidle" });
  expect(new URL(page.url()).pathname).toBe("/horoscope/aries");
});

test("运势总览列出 12 个星座", async ({ page }) => {
  await page.goto("/horoscope", { waitUntil: "networkidle" });
  await expect(
    page.locator("main ul li a[href^='/horoscope/']"),
  ).toHaveCount(12);
});
