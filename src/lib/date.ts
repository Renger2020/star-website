/**
 * 日期处理：站点以 Asia/Shanghai 为「今天」的基准。
 * 所有对外日期都是 YYYY-MM-DD 字符串（无时区歧义，可直接进 URL）。
 */

export const SITE_TIME_ZONE = "Asia/Shanghai";

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** 站点时区的今天，YYYY-MM-DD */
export function todayIso(now: Date = new Date()): string {
  // en-CA 的短日期格式即 YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SITE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** 严格解析 YYYY-MM-DD；非法（含 2/30 之类）返回 null */
export function parseIsoDate(value: string): Date | null {
  const matched = ISO_DATE_PATTERN.exec(value);
  if (!matched) return null;
  const year = Number(matched[1]);
  const month = Number(matched[2]);
  const day = Number(matched[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  // 回读校验，挡住 2026-02-30 这类日期
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function isIsoDate(value: string): boolean {
  return parseIsoDate(value) !== null;
}

function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDaysIso(iso: string, days: number): string {
  const date = parseIsoDate(iso);
  if (!date) throw new Error(`addDaysIso: 非法日期 ${iso}`);
  date.setUTCDate(date.getUTCDate() + days);
  return toIso(date);
}

/** 「12 月 2 日 周二」 */
export function formatZhDate(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const weekday = new Intl.DateTimeFormat("zh-CN", {
    weekday: "short",
    timeZone: "UTC",
  }).format(date);
  return `${month} 月 ${day} 日 ${weekday}`;
}

/** 「12/02」紧凑格式 */
export function formatShortDate(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${month}/${day}`;
}

export type RelativeDayLabel = "今天" | "昨天" | "明天" | "本周" | null;

export function relativeDayLabel(iso: string, today: string): RelativeDayLabel {
  if (iso === today) return "今天";
  if (iso === addDaysIso(today, -1)) return "昨天";
  if (iso === addDaysIso(today, 1)) return "明天";
  return null;
}

/** 日期页允许访问的范围：今天 ±7 天，避免产生无上限的低质量 URL */
export const DATE_WINDOW_DAYS = 7;

export function isWithinDateWindow(
  iso: string,
  today: string = todayIso(),
): boolean {
  const target = parseIsoDate(iso);
  const base = parseIsoDate(today);
  if (!target || !base) return false;
  const diffDays = Math.round(
    (target.getTime() - base.getTime()) / 86_400_000,
  );
  return Math.abs(diffDays) <= DATE_WINDOW_DAYS;
}

/** 包含指定日期的自然周（周一 → 周日） */
export function weekRangeOf(iso: string): { start: string; end: string } {
  const date = parseIsoDate(iso);
  if (!date) throw new Error(`weekRangeOf: 非法日期 ${iso}`);
  const weekday = date.getUTCDay(); // 0 = 周日
  const offsetToMonday = weekday === 0 ? -6 : 1 - weekday;
  const start = toIso(new Date(date.getTime() + offsetToMonday * 86_400_000));
  const end = addDaysIso(start, 6);
  return { start, end };
}
