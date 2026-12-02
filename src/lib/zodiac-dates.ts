import type { ZodiacDateRange, ZodiacSlug } from "@/types/zodiac";
import { isValidMonthDay } from "@/lib/zodiac";

/**
 * 生日 → 星座的紧凑日期表。
 *
 * 为什么不直接用 signs.json：生日查询是纯客户端计算，若 import 完整数据，
 * 会把 12 星座的长文一并打进 bundle。这里只保留判断所需的 4 个字段，
 * 并由单测保证与 signs.json 的 dateRange 完全一致（见 lib/zodiac-data.test.ts）。
 */
export interface ZodiacDateEntry {
  slug: ZodiacSlug;
  nameZh: string;
  symbol: string;
  dateRange: ZodiacDateRange;
}

export const ZODIAC_DATE_TABLE: readonly ZodiacDateEntry[] = [
  { slug: "aries", nameZh: "白羊座", symbol: "♈", dateRange: { startMonth: 3, startDay: 21, endMonth: 4, endDay: 19 } },
  { slug: "taurus", nameZh: "金牛座", symbol: "♉", dateRange: { startMonth: 4, startDay: 20, endMonth: 5, endDay: 20 } },
  { slug: "gemini", nameZh: "双子座", symbol: "♊", dateRange: { startMonth: 5, startDay: 21, endMonth: 6, endDay: 21 } },
  { slug: "cancer", nameZh: "巨蟹座", symbol: "♋", dateRange: { startMonth: 6, startDay: 22, endMonth: 7, endDay: 22 } },
  { slug: "leo", nameZh: "狮子座", symbol: "♌", dateRange: { startMonth: 7, startDay: 23, endMonth: 8, endDay: 22 } },
  { slug: "virgo", nameZh: "处女座", symbol: "♍", dateRange: { startMonth: 8, startDay: 23, endMonth: 9, endDay: 22 } },
  { slug: "libra", nameZh: "天秤座", symbol: "♎", dateRange: { startMonth: 9, startDay: 23, endMonth: 10, endDay: 23 } },
  { slug: "scorpio", nameZh: "天蝎座", symbol: "♏", dateRange: { startMonth: 10, startDay: 24, endMonth: 11, endDay: 22 } },
  { slug: "sagittarius", nameZh: "射手座", symbol: "♐", dateRange: { startMonth: 11, startDay: 23, endMonth: 12, endDay: 21 } },
  { slug: "capricorn", nameZh: "摩羯座", symbol: "♑", dateRange: { startMonth: 12, startDay: 22, endMonth: 1, endDay: 19 } },
  { slug: "aquarius", nameZh: "水瓶座", symbol: "♒", dateRange: { startMonth: 1, startDay: 20, endMonth: 2, endDay: 18 } },
  { slug: "pisces", nameZh: "双鱼座", symbol: "♓", dateRange: { startMonth: 2, startDay: 19, endMonth: 3, endDay: 20 } },
] as const;

function inRange(month: number, day: number, range: ZodiacDateRange): boolean {
  const current = month * 100 + day;
  const start = range.startMonth * 100 + range.startDay;
  const end = range.endMonth * 100 + range.endDay;
  // 跨年区间（如摩羯 12/22 – 1/19）用「大于等于起点 或 小于等于终点」
  return start <= end
    ? current >= start && current <= end
    : current >= start || current <= end;
}

/** 生日 → 星座 slug。日期非法时返回 null（由调用方给出错误提示） */
export function dateToZodiacSlug(month: number, day: number): ZodiacSlug | null {
  if (!isValidMonthDay(month, day)) return null;
  const hit = ZODIAC_DATE_TABLE.find((entry) => inRange(month, day, entry.dateRange));
  return hit?.slug ?? null;
}

/** 生日 → 紧凑表条目（用于客户端直接渲染结果卡，无需拉取完整数据） */
export function dateToZodiacEntry(month: number, day: number): ZodiacDateEntry | null {
  const slug = dateToZodiacSlug(month, day);
  if (!slug) return null;
  return ZODIAC_DATE_TABLE.find((entry) => entry.slug === slug) ?? null;
}

/**
 * 判断生日是否落在某个星座区间的首/末日（交界日）。
 * 用于提示「不同流派口径可能相差一天」。
 */
export function isBoundaryDay(month: number, day: number): boolean {
  const entry = dateToZodiacEntry(month, day);
  if (!entry) return false;
  const { startMonth, startDay, endMonth, endDay } = entry.dateRange;
  return (month === startMonth && day === startDay) || (month === endMonth && day === endDay);
}
