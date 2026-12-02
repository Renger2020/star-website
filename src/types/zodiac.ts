/**
 * 星座领域类型。
 * 字段命名与 M1 方案一致；SEO 字段改为运行时派生（见 lib/seo.ts），
 * 避免在 12 条数据里重复维护 title/description 造成双写不一致。
 */

export const ZODIAC_SLUGS = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;

export type ZodiacSlug = (typeof ZODIAC_SLUGS)[number];

export type ZodiacElement = "fire" | "earth" | "air" | "water";

export type ZodiacModality = "cardinal" | "fixed" | "mutable";

/** 星座日期区间。允许跨年（摩羯 12/22 – 1/19） */
export interface ZodiacDateRange {
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
}

export interface LuckyColor {
  name: string;
  /** #RRGGBB，仅用于色块展示 */
  hex: string;
}

export interface ZodiacPersonality {
  /** 性格总述 */
  summary: string;
  /** 优势，3 条 */
  strengths: string[];
  /** 需要注意的地方，3 条 */
  weaknesses: string[];
}

export interface ZodiacSign {
  slug: ZodiacSlug;
  nameZh: string;
  nameEn: string;
  /** Unicode 星座符号 ♈–♓ */
  symbol: string;
  dateRange: ZodiacDateRange;
  element: ZodiacElement;
  modality: ZodiacModality;
  rulingPlanet: string;
  luckyColor: LuckyColor;
  luckyNumbers: number[];
  /** 3–4 个性格关键词 */
  keywords: string[];
  /** 列表卡片用的一句话，≤ 50 字 */
  shortDescription: string;
  personality: ZodiacPersonality;
  love: string;
  career: string;
  health: string;
}
