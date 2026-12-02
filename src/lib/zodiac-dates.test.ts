import { describe, expect, it } from "vitest";
import signsRaw from "@/data/signs.json";
import { isValidMonthDay } from "@/lib/zodiac";
import {
  ZODIAC_DATE_TABLE,
  dateToZodiacEntry,
  dateToZodiacSlug,
  isBoundaryDay,
} from "@/lib/zodiac-dates";

const tableSlugs = ZODIAC_DATE_TABLE.map((entry) => entry.slug);

describe("生日 → 星座：区间端点", () => {
  it.each(ZODIAC_DATE_TABLE.map((entry) => [entry.slug, entry.dateRange] as const))(
    "%s 的首日与末日都归属于自己",
    (slug, range) => {
      expect(dateToZodiacSlug(range.startMonth, range.startDay)).toBe(slug);
      expect(dateToZodiacSlug(range.endMonth, range.endDay)).toBe(slug);
    },
  );
});

describe("生日 → 星座：区间前一天归属上一个星座", () => {
  it.each(
    ZODIAC_DATE_TABLE.map((entry, index) => {
      const previous = ZODIAC_DATE_TABLE[(index + 11) % 12]!;
      return [entry.slug, entry.dateRange, previous.slug] as const;
    }),
  )("%s 首日的前一天属于 %s 的前一个星座", (_slug, range, previousSlug) => {
    const date = new Date(Date.UTC(2024, range.startMonth - 1, range.startDay));
    date.setUTCDate(date.getUTCDate() - 1);
    expect(dateToZodiacSlug(date.getUTCMonth() + 1, date.getUTCDate())).toBe(
      previousSlug,
    );
  });
});

describe("跨年区间（摩羯 12/22 – 1/19）", () => {
  it.each([
    [12, 22, "capricorn"],
    [12, 25, "capricorn"],
    [12, 31, "capricorn"],
    [1, 1, "capricorn"],
    [1, 19, "capricorn"],
    [1, 20, "aquarius"],
    [12, 21, "sagittarius"],
    [12, 23, "capricorn"],
  ])("%i/%i → %s", (month, day, slug) => {
    expect(dateToZodiacSlug(month, day)).toBe(slug);
  });
});

describe("闰日与常见边界", () => {
  it.each([
    [2, 29, "pisces"],
    [2, 19, "pisces"],
    [2, 18, "aquarius"],
    [3, 20, "pisces"],
    [3, 21, "aries"],
    [4, 19, "aries"],
    [4, 20, "taurus"],
    [6, 21, "gemini"],
    [6, 22, "cancer"],
    [9, 22, "virgo"],
    [9, 23, "libra"],
    [11, 22, "scorpio"],
    [11, 23, "sagittarius"],
  ])("%i/%i → %s", (month, day, slug) => {
    expect(dateToZodiacSlug(month, day)).toBe(slug);
  });
});

describe("非法输入", () => {
  it.each([
    [0, 10],
    [13, 1],
    [2, 30],
    [4, 31],
    [1, 0],
    [-1, 5],
    [6, 31],
  ])("%i/%i 返回 null", (month, day) => {
    expect(dateToZodiacSlug(month, day)).toBeNull();
    expect(isValidMonthDay(month, day)).toBe(false);
  });

  it("非整数返回 null", () => {
    expect(dateToZodiacSlug(3.5, 21)).toBeNull();
    expect(dateToZodiacSlug(3, Number.NaN)).toBeNull();
  });
});

describe("交界日提示", () => {
  it("首日与末日被识别为交界日", () => {
    expect(isBoundaryDay(3, 21)).toBe(true);
    expect(isBoundaryDay(4, 19)).toBe(true);
    expect(isBoundaryDay(12, 22)).toBe(true);
    expect(isBoundaryDay(1, 19)).toBe(true);
  });

  it("区间中段不是交界日", () => {
    expect(isBoundaryDay(4, 5)).toBe(false);
    expect(isBoundaryDay(8, 1)).toBe(false);
  });

  it("非法日期不返回交界日", () => {
    expect(isBoundaryDay(13, 40)).toBe(false);
  });
});

describe("紧凑日期表与 signs.json 保持一致", () => {
  it("12 个 slug 顺序与名称一致", () => {
    expect(tableSlugs).toEqual(signsRaw.map((sign) => sign.slug));
    for (const sign of signsRaw) {
      const entry = ZODIAC_DATE_TABLE.find((item) => item.slug === sign.slug);
      expect(entry, `缺少 ${sign.slug}`).toBeDefined();
      expect(entry?.nameZh).toBe(sign.nameZh);
      expect(entry?.symbol).toBe(sign.symbol);
      expect(entry?.dateRange).toEqual(sign.dateRange);
    }
  });

  it("dateToZodiacEntry 返回可用条目", () => {
    const entry = dateToZodiacEntry(8, 8);
    expect(entry?.slug).toBe("leo");
    expect(entry?.nameZh).toBe("狮子座");
    expect(dateToZodiacEntry(13, 1)).toBeNull();
  });
});
