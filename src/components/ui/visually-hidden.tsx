import type { ReactNode } from "react";

/** 仅对屏幕阅读器可见的文本（视觉隐藏但仍可聚焦/朗读） */
export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className="sr-only">{children}</span>;
}
