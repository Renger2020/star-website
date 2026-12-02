"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

/**
 * 主题切换。
 * - 未挂载前渲染占位，避免服务端/客户端主题不一致导致的 hydration 警告；
 * - 使用 aria-pressed 表达状态，并提供可见文字标签（不只靠图标）。
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme !== "light";
  // 无障碍名称必须包含可见文字（WCAG 2.5.3 label-in-name），
  // 所以标签里保留「深色 / 浅色」这两个可见词，再补充动作说明。
  const label = isDark ? "深色主题，切换到浅色" : "浅色主题，切换到深色";

  if (!mounted) {
    return (
      <span
        className="inline-flex h-9 w-[5.5rem] items-center justify-center rounded-full border border-line text-xs text-muted"
        aria-hidden="true"
      >
        主题
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-pressed={isDark}
      aria-label={label}
      className="inline-flex h-9 w-[5.5rem] items-center justify-center gap-1.5 rounded-full border border-line bg-surface/60 px-3 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-fg"
    >
      <span aria-hidden="true">{isDark ? "☾" : "☀"}</span>
      {isDark ? "深色" : "浅色"}
    </button>
  );
}
