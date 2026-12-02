import { cn } from "@/lib/utils";

export interface ScoreBarProps {
  /** 指标名，如「爱情」 */
  label: string;
  /** 0-100 */
  value: number;
  /** 是否显示数值，默认显示 */
  showValue?: boolean;
  className?: string;
}

/** 分数分档：同时用颜色 + 数字 + 文案表达，不单靠颜色传达信息 */
function toneOf(value: number): { bar: string; text: string } {
  if (value >= 80) return { bar: "bg-star", text: "text-star" };
  if (value >= 60) return { bar: "bg-accent", text: "text-accent" };
  if (value >= 40) return { bar: "bg-muted", text: "text-muted" };
  return { bar: "bg-warn", text: "text-warn" };
}

export function ScoreBar({
  label,
  value,
  showValue = true,
  className,
}: ScoreBarProps) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  const tone = toneOf(safe);

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-muted">{label}</span>
        {showValue ? (
          <span className={cn("font-semibold tabular-nums", tone.text)}>
            {safe}
          </span>
        ) : null}
      </div>
      <div
        role="meter"
        aria-label={`${label}指数`}
        aria-valuenow={safe}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${label} ${safe} 分`}
        className="h-2 overflow-hidden rounded-full bg-surface-2"
      >
        <div
          className={cn("h-full rounded-full transition-[width] duration-500 ease-out", tone.bar)}
          style={{ width: `${safe}%` }}
        />
      </div>
    </div>
  );
}
