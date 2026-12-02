"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { ZODIAC_SLUGS } from "@/types/zodiac";
import type { ZodiacSlug } from "@/types/zodiac";
import { cn } from "@/lib/utils";

export interface PickerSign {
  slug: ZodiacSlug;
  nameZh: string;
  symbol: string;
}

export interface SignPickerProps {
  signs: readonly PickerSign[];
  /** 初始值，用于从结果页返回时保留选择 */
  initialA?: ZodiacSlug;
  initialB?: ZodiacSlug;
}

/** 规范化顺序：与路由 key 保持一致（数值小的在前） */
function canonicalPair(a: ZodiacSlug, b: ZodiacSlug): [ZodiacSlug, ZodiacSlug] {
  return ZODIAC_SLUGS.indexOf(a) <= ZODIAC_SLUGS.indexOf(b) ? [a, b] : [b, a];
}

/**
 * 配对选择器：两个原生 select（移动端直接用系统选择器，键盘与读屏器友好），
 * 选满两个后给出可点击的结果链接。
 */
export function SignPicker({ signs, initialA, initialB }: SignPickerProps) {
  const [first, setFirst] = useState<string>(initialA ?? "");
  const [second, setSecond] = useState<string>(initialB ?? "");

  const ready = first !== "" && second !== "";
  const href = ready
    ? `/match/${canonicalPair(first as ZodiacSlug, second as ZodiacSlug).join("-")}`
    : "/match";

  function swap() {
    setFirst(second);
    setSecond(first);
  }

  return (
    <div className="rounded-card border border-line bg-surface/70 p-5 backdrop-blur-[2px]">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <label className="block">
          <span className="mb-1.5 block text-xs text-muted">第一个星座</span>
          <select
            value={first}
            onChange={(event) => setFirst(event.target.value)}
            className="w-full appearance-none rounded-control border border-line bg-bg-soft px-3 py-2.5 text-sm text-fg focus-visible:border-star/60"
          >
            <option value="">请选择</option>
            {signs.map((sign) => (
              <option key={sign.slug} value={sign.slug}>
                {sign.symbol} {sign.nameZh}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={swap}
          aria-label="交换两个星座"
          className="justify-self-center rounded-full border border-line p-2 text-muted transition-colors hover:border-star/50 hover:text-star sm:mb-1"
        >
          <span aria-hidden="true">⇄</span>
        </button>

        <label className="block">
          <span className="mb-1.5 block text-xs text-muted">第二个星座</span>
          <select
            value={second}
            onChange={(event) => setSecond(event.target.value)}
            className="w-full appearance-none rounded-control border border-line bg-bg-soft px-3 py-2.5 text-sm text-fg focus-visible:border-star/60"
          >
            <option value="">请选择</option>
            {signs.map((sign) => (
              <option key={sign.slug} value={sign.slug}>
                {sign.symbol} {sign.nameZh}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {ready ? (
          <Link href={href} className={buttonClasses({ size: "md" })}>
            查看配对结果
            <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              buttonClasses({ size: "md", variant: "secondary" }),
              "cursor-not-allowed opacity-60",
            )}
          >
            查看配对结果
          </span>
        )}
        <p aria-live="polite" className="text-xs text-muted">
          {ready ? "选择完成，可以查看结果" : "选好两个星座后即可查看结果"}
        </p>
      </div>
    </div>
  );
}
