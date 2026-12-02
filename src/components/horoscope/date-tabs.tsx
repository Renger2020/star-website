import Link from "next/link";
import { addDaysIso, formatShortDate } from "@/lib/date";
import { cn } from "@/lib/utils";

export interface DateTabsProps {
  slug: string;
  /** 当前查看的日期（YYYY-MM-DD）或 null 表示本周 */
  activeDate: string | null;
  today: string;
  className?: string;
}

/**
 * 日期切换：昨天 / 今天 / 明天 / 本周。
 * 用链接而非客户端状态——每次切换是真实 URL，可分享、可被预渲染缓存。
 */
export function DateTabs({ slug, activeDate, today, className }: DateTabsProps) {
  const yesterday = addDaysIso(today, -1);
  const tomorrow = addDaysIso(today, 1);

  const items = [
    { href: `/horoscope/${slug}/${yesterday}`, label: "昨天", date: yesterday },
    { href: `/horoscope/${slug}`, label: "今天", date: today },
    { href: `/horoscope/${slug}/${tomorrow}`, label: "明天", date: tomorrow },
    { href: `/horoscope/${slug}/week`, label: "本周", date: null },
  ] as const;

  return (
    <nav aria-label="切换运势日期" className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item) => {
        const active =
          item.date === null ? activeDate === null : item.date === activeDate;
        return (
          <Link
            key={item.label}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-w-[4.5rem] flex-col items-center rounded-control border px-3 py-1.5 text-xs transition-colors",
              active
                ? "border-star/60 bg-star/12 font-medium text-star"
                : "border-line text-muted hover:border-line-strong hover:text-fg",
            )}
          >
            <span>{item.label}</span>
            {/* 不做降透明度处理：10px 小字在半透明后对比度会低于 WCAG AA 4.5:1 */}
            <span className="text-[10px] tabular-nums text-muted">
              {item.date ? formatShortDate(item.date) : "7 天"}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
