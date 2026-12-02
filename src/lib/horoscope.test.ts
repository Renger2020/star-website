import { describe, expect, it } from "vitest";
import {
  compareHoroscopes,
  generateDailyHoroscope,
  generateWeeklyHoroscope,
} from "@/lib/horoscope";
import { zodiacRepository } from "@/lib/data/zodiac-repository";
import { addDaysIso, parseIsoDate } from "@/lib/date";
import type { HoroscopeScores } from "@/types/horoscope";

const signs = await zodiacRepository.listSigns();
const DATES = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-06-15", "2027-01-01"];

describe("每日运势生成器", () => {
  it("同一输入永远得到同一结果（可缓存、可水合）", () => {
    const sign = signs[0]!;
    const a = generateDailyHoroscope(sign, "2026-12-01");
    const b = generateDailyHoroscope(sign, "2026-12-01");
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("12 星座 × 5 个日期：分数都在合法区间", () => {
    for (const sign of signs) {
      for (const date of DATES) {
        const horoscope = generateDailyHoroscope(sign, date);
        const { scores } = horoscope;
        for (const key of ["love", "career", "wealth", "health"] as const) {
          expect(scores[key], `${sign.slug} ${date} ${key}`).toBeGreaterThanOrEqual(44);
          expect(scores[key]).toBeLessThanOrEqual(99);
        }
        expect(scores.overall).toBeGreaterThanOrEqual(35);
        expect(scores.overall).toBeLessThanOrEqual(99);
      }
    }
  });

  it("同一天不同星座的分数不应完全相同", () => {
    const values = signs.map(
      (sign) => generateDailyHoroscope(sign, "2026-12-01").scores.overall,
    );
    expect(new Set(values).size).toBeGreaterThan(6);
  });

  it("同一星座不同日期的综合分应当变化", () => {
    const sign = signs[3]!;
    const values = DATES.map(
      (date) => generateDailyHoroscope(sign, date).scores.overall,
    );
    expect(new Set(values).size).toBeGreaterThan(2);
  });

  it("同一天 12 个星座的总述不应大面积重复", () => {
    const summaries = signs.map(
      (sign) => generateDailyHoroscope(sign, "2026-12-02").summary,
    );
    expect(new Set(summaries).size).toBeGreaterThanOrEqual(8);
  });

  it("字段完整：文案非空、关键词 3 个、契合星座不等于自己", () => {
    for (const sign of signs) {
      const horoscope = generateDailyHoroscope(sign, "2026-12-02");
      expect(horoscope.summary.length).toBeGreaterThan(10);
      expect(horoscope.sections.love.length).toBeGreaterThan(10);
      expect(horoscope.sections.career.length).toBeGreaterThan(10);
      expect(horoscope.sections.wealth.length).toBeGreaterThan(10);
      expect(horoscope.sections.health.length).toBeGreaterThan(10);
      expect(horoscope.keywords).toHaveLength(3);
      expect(horoscope.compatibleSign).not.toBe(sign.slug);
      expect(horoscope.avoidSign).not.toBe(sign.slug);
      expect(horoscope.compatibleSign).not.toBe(horoscope.avoidSign);
      expect(horoscope.lucky.number).toBeGreaterThanOrEqual(1);
      expect(horoscope.lucky.number).toBeLessThanOrEqual(9);
      expect(horoscope.lucky.color.hex).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(horoscope.source).toBe("generated");
    }
  });

  it("按综合分降序排序稳定", () => {
    const list = signs
      .map((sign) => generateDailyHoroscope(sign, "2026-12-01"))
      .sort(compareHoroscopes);
    for (let index = 1; index < list.length; index += 1) {
      const previous = list[index - 1]!;
      const current = list[index]!;
      expect(previous.scores.overall).toBeGreaterThanOrEqual(current.scores.overall);
    }
  });
});

describe("每周运势生成器", () => {
  it("周期是周一 → 周日，共 7 天", () => {
    const sign = signs[0]!;
    const weekly = generateWeeklyHoroscope(sign, "2026-12-02");
    expect(weekly.period).toBeDefined();
    const { start, end } = weekly.period!;
    expect(parseIsoDate(start)?.getUTCDay()).toBe(1);
    expect(parseIsoDate(end)?.getUTCDay()).toBe(0);
    expect(addDaysIso(start, 6)).toBe(end);
    expect(weekly.scope).toBe("weekly");
    expect(weekly.date).toBe(start);
  });

  it("周分数等于 7 天日分数的平均值", () => {
    const sign = signs[5]!;
    const weekly = generateWeeklyHoroscope(sign, "2026-12-02");
    const { start } = weekly.period!;
    const days = Array.from({ length: 7 }, (_, index) => addDaysIso(start, index));
    const dailyScores = days.map(
      (date) => generateDailyHoroscope(sign, date).scores,
    );

    function average(key: keyof HoroscopeScores): number {
      const total = dailyScores.reduce((sum, item) => sum + item[key], 0);
      return Math.round(total / 7);
    }

    expect(weekly.scores).toEqual({
      overall: average("overall"),
      love: average("love"),
      career: average("career"),
      wealth: average("wealth"),
      health: average("health"),
    });
  });

  it("同一周内任意一天生成的周运势一致", () => {
    const sign = signs[8]!;
    const a = generateWeeklyHoroscope(sign, "2026-12-01");
    const b = generateWeeklyHoroscope(sign, "2026-12-06");
    expect(a.period).toEqual(b.period);
    expect(a.scores).toEqual(b.scores);
  });
});
