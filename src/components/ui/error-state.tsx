"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  description?: string;
  /** 出错位置（如「今日运势」），用于提示性文案 */
  context?: string;
  /** 重试回调，通常来自 error.tsx 的 reset */
  onRetry?: () => void;
  /** 自定义动作，优先于默认重试按钮 */
  action?: ReactNode;
  className?: string;
}

export function ErrorState({
  title = "这里暂时出了点问题",
  description = "刷新一下通常就能恢复。如果反复出现，可以回到首页重新进入。",
  context,
  onRetry,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-card border border-danger/30 bg-danger/5 px-6 py-12 text-center",
        className,
      )}
    >
      <span aria-hidden="true" className="text-2xl select-none">
        ⚠
      </span>
      <p className="text-base font-medium text-fg">
        {context ? `${context}加载失败` : title}
      </p>
      <p className="max-w-sm text-sm text-muted">{description}</p>
      <div className="mt-1">
        {action ??
          (onRetry ? (
            <Button size="sm" variant="secondary" onClick={onRetry}>
              重试
            </Button>
          ) : null)}
      </div>
    </div>
  );
}
