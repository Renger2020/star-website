import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  /** 装饰性符号（如 ✦），对屏幕阅读器隐藏 */
  icon?: string;
  title: string;
  description?: string;
  /** 建议提供下一步动作，避免用户走进死胡同 */
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon = "✦",
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-line px-6 py-12 text-center",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="text-2xl text-star/80 select-none"
      >
        {icon}
      </span>
      <p className="text-base font-medium text-fg">{title}</p>
      {description ? (
        <p className="max-w-sm text-sm text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
