import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { SignSymbol } from "@/components/zodiac/sign-symbol";
import { formatZhDate, relativeDayLabel } from "@/lib/date";
import type { Horoscope } from "@/types/horoscope";
import type { ZodiacSign } from "@/types/zodiac";
import { SCORE_LABELS } from "@/types/horoscope";
import { cn } from "@/lib/utils";

export interface HoroscopeCardProps {
  sign: ZodiacSign;
  horoscope: Horoscope;
  /** 排名，从 1 开始；不传则不显示 */
  rank?: number;
  today: string;
  className?: string;
}

/** 运势列表卡片：整卡可点进详情 */
export function HoroscopeCard({
  sign,
  horoscope,
  rank,
  today,
  className,
}: HoroscopeCardProps) {
  const relative = relativeDayLabel(horoscope.date, today);
  const highScore = horoscope.scores.overall >= 80;

  return (
    <Link
      href={`/horoscope/${sign.slug}`}
      className={cn(
        "group flex flex-col gap-3 rounded-card border border-line bg-surface/80 p-4 backdrop-blur-[2px] transition-colors",
        "hover:border-star/60 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-star",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        {typeof rank === "number" ? (
          <span
            aria-hidden="true"
            className={cn(
              "w-5 shrink-0 text-sm font-semibold tabular-nums",
              rank <= 3 ? "text-star" : "text-muted",
            )}
          >
            {rank}
          </span>
        ) : null}
        <SignSymbol symbol={sign.symbol} name={sign.nameZh} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-fg">{sign.nameZh}</p>
          <p className="text-xs tabular-nums text-muted">
            {relative ?? formatZhDate(horoscope.date)}
          </p>
        </div>
        <div className="text-right">
          <p
            className={cn(
              "text-xl font-semibold tabular-nums",
              highScore ? "text-star" : "text-fg",
            )}
          >
            {horoscope.scores.overall}
          </p>
          <p className="text-[10px] text-muted">{SCORE_LABELS.overall}</p>
        </div>
      </div>

      <p className="line-clamp-3 text-sm leading-relaxed text-muted">
        {horoscope.summary}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <Badge tone="accent">
          {SCORE_LABELS.love} {horoscope.scores.love}
        </Badge>
        <Badge tone="neutral">
          {SCORE_LABELS.career} {horoscope.scores.career}
        </Badge>
        <span className="ml-auto text-xs text-muted">
          幸运 {horoscope.lucky.number}
        </span>
      </div>
    </Link>
  );
}
