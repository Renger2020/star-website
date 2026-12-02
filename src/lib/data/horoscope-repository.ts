import type { Horoscope } from "@/types/horoscope";
import type { ZodiacSign } from "@/types/zodiac";
import {
  compareHoroscopes,
  generateDailyHoroscope,
  generateWeeklyHoroscope,
} from "@/lib/horoscope";
import { todayIso } from "@/lib/date";
import { zodiacRepository } from "@/lib/data/zodiac-repository";

export interface HoroscopeWithSign {
  sign: ZodiacSign;
  horoscope: Horoscope;
}

/**
 * 运势数据层（当前为本地确定性生成，未来可替换为 CMS / API 实现）。
 * 注意：不缓存结果对象，避免调用方误改；单次生成开销极小。
 */
export interface HoroscopeRepository {
  getDailyBySlug(slug: string, date?: string): Promise<HoroscopeWithSign | null>;
  getWeeklyBySlug(slug: string, date?: string): Promise<HoroscopeWithSign | null>;
  /** 某天 12 星座运势，按综合分降序 */
  listDaily(date?: string): Promise<HoroscopeWithSign[]>;
}

export const horoscopeRepository: HoroscopeRepository = {
  async getDailyBySlug(slug, date) {
    const sign = await zodiacRepository.getSign(slug);
    if (!sign) return null;
    return { sign, horoscope: generateDailyHoroscope(sign, date ?? todayIso()) };
  },

  async getWeeklyBySlug(slug, date) {
    const sign = await zodiacRepository.getSign(slug);
    if (!sign) return null;
    return {
      sign,
      horoscope: generateWeeklyHoroscope(sign, date ?? todayIso()),
    };
  },

  async listDaily(date) {
    const target = date ?? todayIso();
    const signs = await zodiacRepository.listSigns();
    return signs
      .map((sign) => ({ sign, horoscope: generateDailyHoroscope(sign, target) }))
      .sort((a, b) => compareHoroscopes(a.horoscope, b.horoscope));
  },
};
