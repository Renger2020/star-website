import type { LuckyColor, ZodiacSlug } from "@/types/zodiac";

export type HoroscopeScope = "daily" | "weekly";

/** 五项指数，全部 0–100 整数 */
export interface HoroscopeScores {
  overall: number;
  love: number;
  career: number;
  wealth: number;
  health: number;
}

export interface LuckyMeta {
  color: LuckyColor;
  number: number;
  direction: string;
  timeSlot: string;
}

export interface HoroscopeSections {
  love: string;
  career: string;
  wealth: string;
  health: string;
}

export interface Horoscope {
  slug: ZodiacSlug;
  scope: HoroscopeScope;
  /** daily: YYYY-MM-DD；weekly: 周起始日 */
  date: string;
  /** weekly 才有 */
  period?: { start: string; end: string };
  scores: HoroscopeScores;
  summary: string;
  sections: HoroscopeSections;
  lucky: LuckyMeta;
  /** 今日契合星座 */
  compatibleSign: ZodiacSlug;
  /** 今日需留意的星座 */
  avoidSign: ZodiacSlug;
  keywords: string[];
  /** 数据来源：生成器 or 人工撰写 */
  source: "generated" | "editorial";
  updatedAt: string;
}

export const SECTION_KEYS = ["love", "career", "wealth", "health"] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

export const SCORE_LABELS: Record<"overall" | SectionKey, string> = {
  overall: "综合",
  love: "爱情",
  career: "事业",
  wealth: "财运",
  health: "健康",
};
