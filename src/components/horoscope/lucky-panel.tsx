import { Card } from "@/components/ui/card";
import type { LuckyMeta } from "@/types/horoscope";

export interface LuckyPanelProps {
  lucky: LuckyMeta;
}

/** 今日幸运提示：颜色用色块 + 名称双表达，不只靠颜色传达 */
export function LuckyPanel({ lucky }: LuckyPanelProps) {
  const rows = [
    { label: "幸运颜色", value: lucky.color.name, swatch: lucky.color.hex },
    { label: "幸运数字", value: String(lucky.number) },
    { label: "幸运方位", value: lucky.direction },
    { label: "状态最佳", value: lucky.timeSlot },
  ];

  return (
    <Card tone="outline" padding="sm">
      <h2 className="text-sm font-semibold text-fg">今日幸运提示</h2>
      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-xs text-muted">{row.label}</dt>
            <dd className="mt-0.5 flex items-center gap-1.5 text-fg">
              {row.swatch ? (
                <span
                  aria-hidden="true"
                  className="inline-block h-3.5 w-3.5 rounded-full border border-line-strong"
                  style={{ backgroundColor: row.swatch }}
                />
              ) : null}
              <span className="tabular-nums">{row.value}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        颜色与数字是内容的表达方式，不是开运手段。
      </p>
    </Card>
  );
}
