import rawSigns from "@/data/signs.json";
import { zodiacSignListSchema } from "@/lib/schemas";
import { dateToZodiacSlug } from "@/lib/zodiac-dates";
import type { ZodiacElement, ZodiacSign, ZodiacSlug } from "@/types/zodiac";

/**
 * 本地数据访问层。
 * 页面只依赖这里的函数签名（返回 Promise），将来换成远端 API 时不需要改页面。
 */

// 构建期校验一次：数据写错 → 直接构建失败
const signs: readonly ZodiacSign[] = zodiacSignListSchema.parse(rawSigns);

const bySlug = new Map<string, ZodiacSign>(signs.map((sign) => [sign.slug, sign]));

export interface ZodiacRepository {
  listSigns(): Promise<readonly ZodiacSign[]>;
  getSign(slug: string): Promise<ZodiacSign | null>;
  getSignsByElement(element: ZodiacElement): Promise<readonly ZodiacSign[]>;
  getRelatedSigns(slug: string, limit?: number): Promise<readonly ZodiacSign[]>;
  findSignByBirthday(month: number, day: number): Promise<ZodiacSign | null>;
}

export const zodiacRepository: ZodiacRepository = {
  async listSigns() {
    return signs;
  },

  async getSign(slug) {
    return bySlug.get(slug) ?? null;
  },

  async getSignsByElement(element) {
    return signs.filter((sign) => sign.element === element);
  },

  /** 同元素的其他星座 → 用于详情页「相关星座」 */
  async getRelatedSigns(slug, limit = 3) {
    const current = bySlug.get(slug);
    if (!current) return [];
    return signs
      .filter((sign) => sign.slug !== current.slug && sign.element === current.element)
      .slice(0, limit);
  },

  async findSignByBirthday(month, day) {
    const matched = dateToZodiacSlug(month, day);
    if (!matched) return null;
    return bySlug.get(matched) ?? null;
  },
};

/** 供 generateStaticParams 使用 */
export async function listSignSlugs(): Promise<ZodiacSlug[]> {
  return signs.map((sign) => sign.slug);
}
