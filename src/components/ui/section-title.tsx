import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SectionTitleProps {
  title: string;
  description?: string;
  /** 右侧操作区（例如「查看全部」链接） */
  action?: ReactNode;
  /** 标题层级，默认 h2；页面首个标题传 h1 */
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
}

export function SectionTitle({
  title,
  description,
  action,
  as: Heading = "h2",
  id,
  className,
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        "mb-4 flex flex-wrap items-end justify-between gap-3",
        className,
      )}
    >
      <div className="space-y-1">
        <Heading
          id={id}
          className={cn(
            "font-semibold text-fg",
            Heading === "h1" ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl",
          )}
        >
          {title}
        </Heading>
        {description ? (
          <p className="max-w-prose text-sm text-muted">{description}</p>
        ) : null}
      </div>
      {action ? <div className="text-sm">{action}</div> : null}
    </div>
  );
}
