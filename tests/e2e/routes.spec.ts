import { expect, test } from "@playwright/test";

/** 核心页面可达性 + 基本 SEO 元信息 */
const routes = [
  { path: "/", title: /星海邮局/, heading: /30 秒看懂今天的自己/ },
  { path: "/zodiac", title: /12 星座/, heading: /12 星座/ },
  { path: "/zodiac/aries", title: /白羊座/, heading: /白羊座/ },
  { path: "/horoscope", title: /今日运势/, heading: /12 星座今日运势/ },
  { path: "/horoscope/aries", title: /白羊座今日运势/, heading: /白羊座/ },
  { path: "/match", title: /星座配对/, heading: /星座配对/ },
  { path: "/match/aries-scorpio", title: /配对/, heading: /白羊座和天蝎座配对/ },
  { path: "/birthday", title: /生日查星座/, heading: /生日查星座/ },
  { path: "/about", title: /关于/, heading: /关于/ },
] as const;

for (const route of routes) {
  test(`页面可访问：${route.path}`, async ({ page }) => {
    const response = await page.goto(route.path, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(route.title);
    await expect(page.locator("main h1").first()).toContainText(route.heading);
    // 每页都必须有免责声明入口
    await expect(page.locator('a[href="/about"]').first()).toBeVisible();
  });
}

test("每页只有一个 h1", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route.path, { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toHaveCount(1);
  }
});

test("结构化数据与 canonical 存在", async ({ page }) => {
  await page.goto("/zodiac/aries", { waitUntil: "domcontentloaded" });

  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(canonical).toContain("/zodiac/aries");

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  expect(jsonLd.length).toBeGreaterThanOrEqual(2);
  const joined = jsonLd.join("\n");
  expect(joined).toContain("BreadcrumbList");
  expect(joined).toContain("WebPage");
});

test("分享图使用预生成的 OG 资源", async ({ page }) => {
  await page.goto("/zodiac/leo", { waitUntil: "domcontentloaded" });
  const ogImage = await page
    .locator('meta[property="og:image"]')
    .getAttribute("content");
  expect(ogImage).toContain("/og/zodiac/leo.png");
});

test("未知星座 slug 被重定向回列表页", async ({ page }) => {
  const response = await page.goto("/zodiac/not-a-sign", {
    waitUntil: "domcontentloaded",
  });
  // 308 由 middleware 直接返回（不再落到 404 分支，日志更干净）
  expect(response?.status()).toBe(200);
  expect(new URL(page.url()).pathname).toBe("/zodiac");
});
