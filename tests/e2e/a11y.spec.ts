import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

/**
 * 无障碍自动检查：用 axe-core 按 WCAG 2.0/2.1 A + AA 规则扫描核心页面。
 * 只把 serious / critical 视为失败——minor 级别多为风格建议，人工判断更合适。
 */

// 直接读取依赖里的 axe 源码注入页面，避免额外网络请求
const axeSource = readFileSync(
  join(process.cwd(), "node_modules", "axe-core", "axe.min.js"),
  "utf8",
);

const pages = [
  "/",
  "/zodiac",
  "/zodiac/aries",
  "/horoscope",
  "/horoscope/aries",
  "/match",
  "/match/aries-scorpio",
  "/birthday",
  "/about",
] as const;

interface AxeResult {
  violations: Array<{ id: string; impact: string | null; help: string }>;
}

for (const path of pages) {
  test(`WCAG A/AA：${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: "networkidle" });
    await page.addScriptTag({ content: axeSource });

    const result = (await page.evaluate(async () => {
      const scope = window as unknown as {
        axe: {
          run: (
            context: Document,
            options: Record<string, unknown>,
          ) => Promise<AxeResult>;
        };
      };
      return scope.axe.run(document, {
        runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
      });
    })) as AxeResult;

    const blocking = result.violations.filter(
      (item) => item.impact === "serious" || item.impact === "critical",
    );
    expect(
      blocking,
      `${path} 存在严重无障碍问题：${blocking.map((item) => item.id).join(", ")}`,
    ).toHaveLength(0);
  });
}

test("跳过链接是第一个可聚焦元素", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
  expect(focused).toContain("跳到主要内容");
});

test("主题切换可用键盘操作且有可读标签", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const toggle = page.getByRole("button", { name: /深色主题/ });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(
    page.getByRole("button", { name: /浅色主题/ }),
  ).toBeVisible();
});

test("移动端底部导航标记当前页", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/zodiac", { waitUntil: "networkidle" });
  const active = page.locator("nav[aria-label='主导航'] a[aria-current='page']");
  await expect(active.first()).toContainText("星座");
});
