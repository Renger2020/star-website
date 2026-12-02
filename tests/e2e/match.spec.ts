import { expect, test } from "@playwright/test";

test("配对选择器 → 结果页 → 切换关系视角", async ({ page }) => {
  await page.goto("/match", { waitUntil: "networkidle" });

  await page.locator("select").first().selectOption("aries");
  await page.locator("select").nth(1).selectOption("scorpio");
  await page.getByRole("link", { name: /查看配对结果/ }).click();

  await page.waitForURL("**/match/aries-scorpio");
  await expect(page.locator("main h1").first()).toHaveText("白羊座和天蝎座配对");

  const gauge = page.locator("[role='tabpanel'] span.text-3xl").first();
  await expect(gauge).toBeVisible();
  const romantic = await gauge.innerText();

  await page.getByRole("tab", { name: "同事" }).click();
  await expect
    .poll(async () => gauge.innerText(), { timeout: 5000 })
    .not.toBe(romantic);

  await expect(page.getByRole("tab", { name: "同事" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("键盘可以切换关系视角", async ({ page }) => {
  await page.goto("/match/taurus-virgo", { waitUntil: "networkidle" });
  await page.getByRole("tab", { name: "情侣" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "朋友" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("反向地址重定向到规范地址", async ({ page }) => {
  await page.goto("/match/scorpio-aries", { waitUntil: "networkidle" });
  expect(new URL(page.url()).pathname).toBe("/match/aries-scorpio");
});

test("同星座组合可以打开", async ({ page }) => {
  const response = await page.goto("/match/aries-aries", {
    waitUntil: "domcontentloaded",
  });
  expect(response?.status()).toBe(200);
  await expect(page.locator("main h1").first()).toHaveText("白羊座和白羊座配对");
});
