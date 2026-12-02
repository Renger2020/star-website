import type { Compatibility } from "@/types/compatibility";
import type { ZodiacSign, ZodiacSlug } from "@/types/zodiac";
import {
  allPairKeys,
  generateCompatibility,
  parsePairKey,
} from "@/lib/compatibility";
import { zodiacRepository } from "@/lib/data/zodiac-repository";

export interface CompatibilityResult {
  signA: ZodiacSign;
  signB: ZodiacSign;
  compatibility: Compatibility;
}

/** /match 页面展示的常见组合（不做排行榜，避免暗示「最优配对」） */
export const FEATURED_PAIRS: readonly string[] = [
  "aries-libra",
  "taurus-virgo",
  "gemini-sagittarius",
  "cancer-capricorn",
  "leo-aquarius",
  "scorpio-pisces",
] as const;

export interface CompatibilityRepository {
  listPairKeys(): Promise<string[]>;
  getByKey(key: string): Promise<CompatibilityResult | null>;
  getBySlugs(a: ZodiacSlug, b: ZodiacSlug): Promise<CompatibilityResult | null>;
  listFeatured(): Promise<CompatibilityResult[]>;
}

async function loadPair(a: ZodiacSlug, b: ZodiacSlug): Promise<CompatibilityResult | null> {
  const [signA, signB] = await Promise.all([
    zodiacRepository.getSign(a),
    zodiacRepository.getSign(b),
  ]);
  if (!signA || !signB) return null;
  return {
    signA,
    signB,
    compatibility: generateCompatibility(signA, signB),
  };
}

export const compatibilityRepository: CompatibilityRepository = {
  async listPairKeys() {
    return allPairKeys();
  },

  async getByKey(key) {
    const parsed = parsePairKey(key);
    if (!parsed) return null;
    return loadPair(parsed.a, parsed.b);
  },

  async getBySlugs(a, b) {
    return loadPair(a, b);
  },

  async listFeatured() {
    const results = await Promise.all(
      FEATURED_PAIRS.map((key) => this.getByKey(key)),
    );
    return results.filter((item): item is CompatibilityResult => item !== null);
  },
};
