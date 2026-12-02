"use client";

import { useMemo, useState } from "react";
import { SignGrid } from "@/components/zodiac/sign-grid";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { ELEMENT_META } from "@/lib/zodiac";
import type { SignCardData } from "@/lib/sign-card-data";
import type { ZodiacElement } from "@/types/zodiac";
import { cn } from "@/lib/utils";

type Filter = "all" | ZodiacElement;

const FILTER_ORDER: readonly Filter[] = ["all", "fire", "earth", "air", "water"];

export interface ZodiacExplorerProps {
  items: readonly SignCardData[];
}

/**
 * 星座列表筛选器（客户端）。
 * 只接收卡片字段，不携带长文，bundle 很小；
 * 筛选结果通过 aria-live 播报，键盘可直接操作。
 */
export function ZodiacExplorer({ items }: ZodiacExplorerProps) {
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([["all", items.length]]);
    for (const item of items) {
      map.set(item.element, (map.get(item.element) ?? 0) + 1);
    }
    return map;
  }, [items]);

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((item) => item.element === filter)),
    [filter, items],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="按元素筛选星座">
        {FILTER_ORDER.map((key) => {
          const active = filter === key;
          const label = key === "all" ? "全部" : ELEMENT_META[key].label;
          const count = counts.get(key) ?? 0;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                active
                  ? "border-star/60 bg-star/12 font-medium text-star"
                  : "border-line text-muted hover:border-line-strong hover:text-fg",
              )}
            >
              {label}
              <span className="text-xs tabular-nums">{count}</span>
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="text-xs text-muted">
        当前显示 {visible.length} 个星座
        {filter === "all" ? "" : `（${ELEMENT_META[filter].label}）`}
      </p>

      {visible.length > 0 ? (
        <SignGrid signs={visible} />
      ) : (
        <EmptyState
          title="这个筛选下没有星座"
          description="换一个元素看看，或者回到全部星座。"
          action={
            <Button size="sm" variant="secondary" onClick={() => setFilter("all")}>
              查看全部
            </Button>
          }
        />
      )}
    </div>
  );
}
