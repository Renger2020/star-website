import type { ZodiacElement, ZodiacModality } from "@/types/zodiac";

export const ELEMENT_META: Record<
  ZodiacElement,
  { label: string; short: string; description: string; tone: "danger" | "success" | "accent" | "star" }
> = {
  fire: {
    label: "火象",
    short: "火",
    description: "行动先行，靠热情与直觉推动事情",
    tone: "danger",
  },
  earth: {
    label: "土象",
    short: "土",
    description: "看重结果与质感，节奏稳、耐力长",
    tone: "success",
  },
  air: {
    label: "风象",
    short: "风",
    description: "用信息和关系理解世界，脑筋转得快",
    tone: "accent",
  },
  water: {
    label: "水象",
    short: "水",
    description: "感受力强，靠情绪与联结做判断",
    tone: "star",
  },
};

export const MODALITY_LABEL: Record<ZodiacModality, string> = {
  cardinal: "开创",
  fixed: "固定",
  mutable: "变动",
};

export const MODALITY_HINT: Record<ZodiacModality, string> = {
  cardinal: "擅长开始一件事",
  fixed: "擅长把一件事守住",
  mutable: "擅长跟着变化调整",
};

/** 把 { startMonth: 3, startDay: 21 } 格式化为「3 月 21 日」 */
export function formatMonthDay(month: number, day: number): string {
  return `${month} 月 ${day} 日`;
}

/** 「3 月 21 日 – 4 月 19 日」；跨年区间也能正确表达 */
export function formatDateRange(range: {
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}): string {
  return `${formatMonthDay(range.startMonth, range.startDay)} – ${formatMonthDay(range.endMonth, range.endDay)}`;
}

/** 用于「日期范围」紧凑展示：3/21 – 4/19 */
export function formatDateRangeCompact(range: {
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}): string {
  return `${range.startMonth}/${range.startDay} – ${range.endMonth}/${range.endDay}`;
}

/** 校验月份与日期是否真实存在（2 月按 29 天，兼容闰年生日） */
export function isValidMonthDay(month: number, day: number): boolean {
  if (!Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12) return false;
  const maxDay = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  if (maxDay === undefined) return false;
  return day >= 1 && day <= maxDay;
}
