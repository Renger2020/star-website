import { z } from "zod";

/**
 * 数据校验：JSON 数据在模块加载时校验一次。
 * 数据写错时构建直接失败，而不是上线后页面空白。
 */

const month = z.number().int().min(1).max(12);
const day = z.number().int().min(1).max(31);

export const zodiacDateRangeSchema = z.object({
  startMonth: month,
  startDay: day,
  endMonth: month,
  endDay: day,
});

export const luckyColorSchema = z.object({
  name: z.string().min(1).max(12),
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "颜色需为 #RRGGBB 格式"),
});

export const zodiacSignSchema = z.object({
  slug: z.enum([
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
  ]),
  nameZh: z.string().min(2).max(6),
  nameEn: z.string().min(3).max(16),
  symbol: z.string().length(1),
  dateRange: zodiacDateRangeSchema,
  element: z.enum(["fire", "earth", "air", "water"]),
  modality: z.enum(["cardinal", "fixed", "mutable"]),
  rulingPlanet: z.string().min(1).max(12),
  luckyColor: luckyColorSchema,
  luckyNumbers: z.array(z.number().int().min(1).max(49)).min(2).max(3),
  keywords: z.array(z.string().min(1).max(6)).min(3).max(4),
  shortDescription: z.string().min(10).max(60),
  personality: z.object({
    summary: z.string().min(30).max(200),
    strengths: z.array(z.string().min(4).max(40)).length(3),
    weaknesses: z.array(z.string().min(4).max(40)).length(3),
  }),
  love: z.string().min(50).max(260),
  career: z.string().min(50).max(260),
  health: z.string().min(40).max(240),
});

export const zodiacSignListSchema = z
  .array(zodiacSignSchema)
  .length(12)
  .refine(
    (signs) => new Set(signs.map((sign) => sign.slug)).size === 12,
    "12 个星座的 slug 不能重复",
  );

export type ZodiacSignInput = z.input<typeof zodiacSignSchema>;
