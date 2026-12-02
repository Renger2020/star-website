import { cn } from "@/lib/utils";

type Size = "sm" | "md" | "lg" | "xl";

const sizes: Record<Size, string> = {
  sm: "h-9 w-9 text-base",
  md: "h-12 w-12 text-xl",
  lg: "h-16 w-16 text-3xl",
  xl: "h-20 w-20 text-4xl",
};

export interface SignSymbolProps {
  symbol: string;
  /** 星座中文名，用于无障碍标签 */
  name: string;
  size?: Size;
  className?: string;
}

/** 星座符号徽章：纯文字符号 + 金边圆形，无图片依赖 */
export function SignSymbol({
  symbol,
  name,
  size = "md",
  className,
}: SignSymbolProps) {
  return (
    <span
      role="img"
      aria-label={`${name}符号`}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface-2/70 font-normal text-star select-none",
        sizes[size],
        className,
      )}
    >
      {/* U+FE0E 变体选择符：强制文本呈现，避免被系统渲染成彩色 emoji */}
      <span
        aria-hidden="true"
        style={{ fontVariantEmoji: "text" }}
        className="leading-none"
      >
        {`${symbol}\uFE0E`}
      </span>
    </span>
  );
}
