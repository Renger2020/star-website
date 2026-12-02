import { describe, expect, it } from "vitest";
import {
  addDaysIso,
  formatZhDate,
  isWithinDateWindow,
  parseIsoDate,
  relativeDayLabel,
  todayIso,
  weekRangeOf,
} from "@/lib/date";

describe("日期基础", () => {
  it("todayIso 返回 YYYY-MM-DD", () => {
    expect(todayIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(todayIso(new Date("2026-12-01T23:30:00+08:00"))).toBe("2026-12-01");
    // 东八区 23:30 时，UTC 仍是同日 15:30；用 UTC 00:30 验证时区换算
    expect(todayIso(new Date("2026-12-01T16:30:00Z"))).toBe("2026-12-02");
  });

  it("parseIsoDate 拒绝不存在的日期", () => {
    expect(parseIsoDate("2026-02-30")).toBeNull();
    expect(parseIsoDate("2026-13-01")).toBeNull();
    expect(parseIsoDate("2026-1-1")).toBeNull();
    expect(parseIsoDate("abc")).toBeNull();
    expect(parseIsoDate("2026-02-29")).toBeNull(); // 2026 非闰年
    expect(parseIsoDate("2024-02-29")?.toISOString()).toBe(
      "2024-02-29T00:00:00.000Z",
    );
  });

  it("addDaysIso 处理跨月跨年", () => {
    expect(addDaysIso("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysIso("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDaysIso("2026-01-01", -1)).toBe("2025-12-31");
    expect(addDaysIso("2024-02-28", 1)).toBe("2024-02-29");
  });

  it("formatZhDate 输出中文日期与星期", () => {
    expect(formatZhDate("2026-12-01")).toMatch(/^12 月 1 日 周/);
    expect(formatZhDate("bad")).toBe("bad");
  });
});

describe("相对日期与窗口", () => {
  it("relativeDayLabel 识别今天/昨天/明天", () => {
    const today = "2026-12-01";
    expect(relativeDayLabel("2026-12-01", today)).toBe("今天");
    expect(relativeDayLabel("2026-11-30", today)).toBe("昨天");
    expect(relativeDayLabel("2026-12-02", today)).toBe("明天");
    expect(relativeDayLabel("2026-12-05", today)).toBeNull();
  });

  it("日期窗口为今天 ±7 天", () => {
    const today = "2026-12-01";
    expect(isWithinDateWindow("2026-12-01", today)).toBe(true);
    expect(isWithinDateWindow("2026-11-24", today)).toBe(true);
    expect(isWithinDateWindow("2026-12-08", today)).toBe(true);
    expect(isWithinDateWindow("2026-11-23", today)).toBe(false);
    expect(isWithinDateWindow("2026-12-09", today)).toBe(false);
    expect(isWithinDateWindow("not-a-date", today)).toBe(false);
  });

  it("weekRangeOf 始终从周一到周日", () => {
    for (const iso of ["2026-12-01", "2026-12-06", "2026-12-07", "2027-01-01"]) {
      const { start, end } = weekRangeOf(iso);
      expect(parseIsoDate(start)?.getUTCDay()).toBe(1);
      expect(parseIsoDate(end)?.getUTCDay()).toBe(0);
      expect(start <= iso).toBe(true);
      expect(iso <= end).toBe(true);
    }
  });
});
