"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { SignSymbol } from "@/components/zodiac/sign-symbol";
import {
  dateToZodiacEntry,
  isBoundaryDay,
} from "@/lib/zodiac-dates";
import { ELEMENT_META, formatDateRange } from "@/lib/zodiac";
import type { ZodiacDateRange, ZodiacElement, ZodiacSlug } from "@/types/zodiac";
import { cn } from "@/lib/utils";

export interface BirthdaySign {
  slug: ZodiacSlug;
  nameZh: string;
  symbol: string;
  element: ZodiacElement;
  dateRange: ZodiacDateRange;
  keywords: string[];
  shortDescription: string;
}

export interface BirthdayFormProps {
  signs: readonly BirthdaySign[];
}

const MONTHS = [
  "1 月",
  "2 月",
  "3 月",
  "4 月",
  "5 月",
  "6 月",
  "7 月",
  "8 月",
  "9 月",
  "10 月",
  "11 月",
  "12 月",
] as const;

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

/**
 * 生日查星座：全部在本地计算，输入不入库、不发请求。
 * 结果区域用 aria-live 播报，键盘与读屏器都能即时收到反馈。
 */
export function BirthdayForm({ signs }: BirthdayFormProps) {
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");

  const monthNumber = Number(month);
  const dayNumber = Number(day);
  const dayOptions = month === "" ? 31 : (DAYS_IN_MONTH[monthNumber - 1] ?? 31);

  const matched = useMemo(() => {
    if (month === "" || day === "") return null;
    if (dayNumber > dayOptions) return null;
    const entry = dateToZodiacEntry(monthNumber, dayNumber);
    if (!entry) return null;
    return {
      entry,
      sign: signs.find((item) => item.slug === entry.slug) ?? null,
      boundary: isBoundaryDay(monthNumber, dayNumber),
    };
  }, [month, day, dayNumber, dayOptions, monthNumber, signs]);

  const invalid = day !== "" && dayNumber > dayOptions;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs text-muted">出生月份</span>
          <select
            value={month}
            onChange={(event) => {
              const next = event.target.value;
              setMonth(next);
              // 换月后如果日期超出该月天数，自动收敛
              const maxDay = next === "" ? 31 : (DAYS_IN_MONTH[Number(next) - 1] ?? 31);
              if (day !== "" && Number(day) > maxDay) setDay("");
            }}
            className="w-full appearance-none rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-fg"
          >
            <option value="">选择月份</option>
            {MONTHS.map((label, index) => (
              <option key={label} value={index + 1}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs text-muted">出生日期</span>
          <select
            value={day}
            onChange={(event) => setDay(event.target.value)}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? "birthday-hint" : undefined}
            className={cn(
              "w-full appearance-none rounded-control border bg-surface px-3 py-2.5 text-sm text-fg",
              invalid ? "border-danger" : "border-line",
            )}
          >
            <option value="">选择日期</option>
            {Array.from({ length: dayOptions }, (_, index) => index + 1).map(
              (value) => (
                <option key={value} value={value}>
                  {value} 日
                </option>
              ),
            )}
          </select>
        </label>
      </div>

      <p id="birthday-hint" className="mt-2 text-xs text-muted">
        2 月按 29 天计算，闰年生日也能查。生日只在你的浏览器里参与计算。
      </p>

      <div aria-live="polite" className="mt-6">
        {matched && matched.sign ? (
          <div className="rounded-card border border-star/40 bg-star/5 p-5">
            <div className="flex items-center gap-4">
              <SignSymbol
                symbol={matched.sign.symbol}
                name={matched.sign.nameZh}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted">
                  {monthNumber} 月 {dayNumber} 日的太阳星座是
                </p>
                <h2 className="mt-0.5 text-xl font-semibold text-fg">
                  {matched.sign.nameZh}
                </h2>
                <p className="text-xs tabular-nums text-muted">
                  {formatDateRange(matched.sign.dateRange)}
                </p>
              </div>
              <Badge tone={ELEMENT_META[matched.sign.element].tone}>
                {ELEMENT_META[matched.sign.element].label}
              </Badge>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              {matched.sign.shortDescription}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {matched.sign.keywords.map((keyword) => (
                <Badge key={keyword} tone="accent">
                  {keyword}
                </Badge>
              ))}
            </div>

            {matched.boundary ? (
              <p className="mt-4 rounded-control border border-warn/30 bg-warn/5 p-3 text-xs leading-relaxed text-muted">
                你出生在该星座的首日或末日（交界日）。不同流派对交界日的归属可能相差一天，
                若结果与你的认知不同，属于口径差异，不是算错。
              </p>
            ) : null}

            <Link
              href={`/zodiac/${matched.sign.slug}`}
              className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-star transition-colors hover:text-star/80"
            >
              查看{matched.sign.nameZh}完整解读
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        ) : (
          <p className="rounded-card border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
            {invalid
              ? "这个月份没有这一天，请重新选择。"
              : "选好月份和日期后，这里会显示你的星座。"}
          </p>
        )}
      </div>
    </div>
  );
}
