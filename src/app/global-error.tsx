"use client";

import { PageContainer } from "@/components/layout/page-container";
import { ErrorState } from "@/components/ui/error-state";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // 生产环境不暴露堆栈，仅保留 digest 便于排查
  if (process.env.NODE_ENV !== "production") {
    console.error(error);
  }

  return (
    <html lang="zh-CN">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#0b0a1f",
          color: "#edeaf7",
          fontFamily:
            'ui-sans-serif, system-ui, "PingFang SC", "Microsoft YaHei", sans-serif',
        }}
      >
        <PageContainer width="prose">
          <ErrorState
            title="页面没能加载"
            description="站点遇到了意外错误，请稍后重试。"
            onRetry={reset}
          />
        </PageContainer>
      </body>
    </html>
  );
}
