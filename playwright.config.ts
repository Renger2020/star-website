import { defineConfig, devices } from "@playwright/test";

/**
 * E2E 配置。
 * - 复用本机已安装的 Edge（不需要额外下载浏览器）
 * - 自带 webServer：测试前自动 next start，测试后关闭
 * - 运行前需要先 pnpm build
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3210",
    locale: "zh-CN",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "edge",
      use: {
        ...devices["Desktop Edge"],
        channel: "msedge",
      },
    },
  ],
  webServer: {
    command: "node ./node_modules/next/dist/bin/next start -p 3210",
    url: "http://127.0.0.1:3210",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
