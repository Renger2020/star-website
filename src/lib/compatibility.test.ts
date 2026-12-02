import { describe, expect, it } from "vitest";
import {
  RELATION_TYPES,
  type CompatibilityLevel,
} from "@/types/compatibility";
import {
  allPairKeys,
  elementPairKey,
  generateCompatibility,
  pairKey,
  parsePairKey,
  scoreHint,
} from "@/lib/compatibility";
import { zodiacRepository } from "@/lib/data/zodiac-repository";

const signs = await zodiacRepository.listSigns();
const bySlug = new Map(signs.map((sign) => [sign.slug, sign]));

function signOf(slug: string) {
  const sign = bySlug.get(slug as (typeof signs)[number]["slug"]);
  if (!sign) throw new Error(`缺少星座 ${slug}`);
  return sign;
}

describe("配对 key 规范化", () => {
  it("78 组（66 组不同星座 + 12 组同星座），不重复", () => {
    const keys = allPairKeys();
    expect(keys).toHaveLength(78);
    expect(new Set(keys).size).toBe(78);
    const same = keys.filter((key) => {
      const [a, b] = key.split("-");
      return a === b;
    });
    expect(same).toHaveLength(12);
  });

  it("pairKey 与顺序无关", () => {
    expect(pairKey("scorpio", "aries")).toBe(pairKey("aries", "scorpio"));
    expect(pairKey("aries", "scorpio")).toBe("aries-scorpio");
    expect(pairKey("pisces", "aries")).toBe("aries-pisces");
    expect(pairKey("leo", "leo")).toBe("leo-leo");
  });

  it("元素组合 key 与顺序无关", () => {
    expect(elementPairKey("water", "fire")).toBe("fire-water");
    expect(elementPairKey("fire", "water")).toBe("fire-water");
    expect(elementPairKey("air", "air")).toBe("air-air");
  });

  it("parsePairKey 校验格式与规范化", () => {
    expect(parsePairKey("aries-scorpio")).toEqual({
      a: "aries",
      b: "scorpio",
      key: "aries-scorpio",
      canonical: true,
    });
    expect(parsePairKey("scorpio-aries")?.canonical).toBe(false);
    expect(parsePairKey("scorpio-aries")?.key).toBe("aries-scorpio");
    expect(parsePairKey("aries-aries")?.canonical).toBe(true);
    expect(parsePairKey("aries")).toBeNull();
    expect(parsePairKey("aries-unknown")).toBeNull();
    expect(parsePairKey("aries-scorpio-pisces")).toBeNull();
    expect(parsePairKey("")).toBeNull();
  });
});

describe("配对内容生成", () => {
  it("12×12 全组合只产生 78 个 key", () => {
    const keys = new Set<string>();
    for (const a of signs) {
      for (const b of signs) {
        keys.add(generateCompatibility(a, b).key);
      }
    }
    expect(keys.size).toBe(78);
  });

  it("同一对星座结果稳定，且与顺序无关（分数层面）", () => {
    const a = signOf("aries");
    const b = signOf("scorpio");
    const first = generateCompatibility(a, b);
    const second = generateCompatibility(a, b);
    const reversed = generateCompatibility(b, a);

    expect(JSON.stringify(first)).toBe(JSON.stringify(second));
    expect(reversed.key).toBe(first.key);
    for (const relation of RELATION_TYPES) {
      expect(reversed.relations[relation].scores).toEqual(
        first.relations[relation].scores,
      );
      expect(reversed.relations[relation].level).toBe(
        first.relations[relation].level,
      );
    }
  });

  it("三个关系视角的分数与内容都齐备且合法", () => {
    const a = signOf("cancer");
    const b = signOf("capricorn");
    const result = generateCompatibility(a, b);

    for (const relation of RELATION_TYPES) {
      const content = result.relations[relation];
      for (const value of Object.values(content.scores)) {
        expect(value).toBeGreaterThanOrEqual(30);
        expect(value).toBeLessThanOrEqual(99);
      }
      expect(content.strengths).toHaveLength(3);
      expect(content.challenges).toHaveLength(3);
      expect(content.advice.length).toBeGreaterThan(10);
      expect(content.summary).toContain(a.nameZh);
      expect(content.summary).toContain(b.nameZh);
      expect(content.headline.length).toBeGreaterThan(1);
    }
  });

  it("分数与等级对应关系正确", () => {
    const expected: Record<string, CompatibilityLevel> = {
      90: "soulmate",
      78: "great",
      66: "good",
      55: "average",
      40: "challenging",
    };
    const thresholds: [number, CompatibilityLevel][] = [
      [100, "soulmate"],
      [85, "soulmate"],
      [84, "great"],
      [75, "great"],
      [74, "good"],
      [62, "good"],
      [61, "average"],
      [50, "average"],
      [49, "challenging"],
      [0, "challenging"],
    ];

    for (const [, level] of thresholds) {
      expect(Object.values(expected)).toContain(level);
    }

    // 用生成器实际产出的所有组合验证单调映射
    const seen = new Map<string, CompatibilityLevel>();
    for (const key of allPairKeys()) {
      const [rawA, rawB] = key.split("-");
      const result = generateCompatibility(signOf(rawA!), signOf(rawB!));
      for (const relation of RELATION_TYPES) {
        const { overall, level } = {
          overall: result.relations[relation].scores.overall,
          level: result.relations[relation].level,
        };
        const derived: CompatibilityLevel =
          overall >= 85
            ? "soulmate"
            : overall >= 75
              ? "great"
              : overall >= 62
                ? "good"
                : overall >= 50
                  ? "average"
                  : "challenging";
        expect(level, `${key} ${relation} ${overall}`).toBe(derived);
        seen.set(level, level);
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });

  it("同一对在情侣与同事视角下不是同一份文案", () => {
    const result = generateCompatibility(signOf("taurus"), signOf("gemini"));
    expect(result.relations.romantic.advice).not.toBe(
      result.relations.work.advice,
    );
    expect(result.relations.romantic.scores.love).not.toBe(
      result.relations.work.scores.love,
    );
  });

  it("scoreHint 覆盖各个分数段", () => {
    expect(scoreHint(90)).toBe("很少见的高分组合");
    expect(scoreHint(78)).toBe("默契度很高");
    expect(scoreHint(65)).toBe("整体顺畅");
    expect(scoreHint(55)).toBe("需要一些磨合");
    expect(scoreHint(40)).toBe("差异明显，靠理解取胜");
  });
});
