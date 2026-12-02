import { cn } from "@/lib/utils";

export interface MatchGaugeProps {
  score: number;
  caption: string;
  className?: string;
}

const SIZE = 132;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * 配对分数环。
 *
 * 数字直接渲染最终分数（SSR / 无 JS 都准确），
 * 只有圆环用 CSS 动画从 0 画到目标值——动画完全在 CSS 里，
 * 因此 prefers-reduced-motion 全局规则可以自动把它降级为瞬时完成。
 */
export function MatchGauge({ score, caption, className }: MatchGaugeProps) {
  const safeScore = Math.max(0, Math.min(100, score));
  const offset = CIRCUMFERENCE * (1 - safeScore / 100);
  const tone =
    safeScore >= 80 ? "var(--star)" : safeScore >= 62 ? "var(--accent)" : "var(--warn)";

  return (
    <div
      className={cn("flex flex-col items-center gap-2", className)}
      role="img"
      aria-label={`配对分数 ${safeScore} 分，${caption}`}
    >
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          aria-hidden="true"
          className="-rotate-90"
        >
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="var(--surface-2)"
            strokeWidth={STROKE}
          />
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={tone}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            className="gauge-ring"
            style={{
              ["--gauge-start" as string]: `${CIRCUMFERENCE}`,
              ["--gauge-end" as string]: `${offset}`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-semibold tabular-nums text-fg">
            {safeScore}
          </span>
          <span className="text-[11px] text-muted">匹配度</span>
        </div>
      </div>
      <p className="text-sm font-medium text-star">{caption}</p>
    </div>
  );
}
