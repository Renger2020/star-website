import { CardLink } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SignSymbol } from "@/components/zodiac/sign-symbol";
import { ELEMENT_META, MODALITY_LABEL, formatDateRangeCompact } from "@/lib/zodiac";
import type { SignCardData } from "@/lib/sign-card-data";
import { cn } from "@/lib/utils";

export interface SignCardProps {
  sign: SignCardData;
  className?: string;
}

/**
 * 星座卡片：整卡是一个链接（a 包裹内容），
 * 内部不再嵌套交互元素，避免键盘与读屏器的焦点混乱。
 */
export function SignCard({ sign, className }: SignCardProps) {
  const element = ELEMENT_META[sign.element];

  return (
    <CardLink
      href={`/zodiac/${sign.slug}`}
      padding="none"
      className={cn(
        "flex h-full flex-col gap-3 p-5 hover:-translate-y-0.5 motion-safe:transition-transform",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <SignSymbol symbol={sign.symbol} name={sign.nameZh} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="flex items-baseline gap-2 text-base font-semibold text-fg">
            <span>{sign.nameZh}</span>
            <span className="text-xs font-normal text-muted" lang="en">
              {sign.nameEn}
            </span>
          </h3>
          <p className="mt-0.5 text-xs tabular-nums text-muted">
            {formatDateRangeCompact(sign.dateRange)}
          </p>
        </div>
      </div>

      <p className="line-clamp-2 text-sm leading-relaxed text-muted">
        {sign.shortDescription}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
        <Badge tone={element.tone}>{element.label}</Badge>
        <Badge tone="neutral">{MODALITY_LABEL[sign.modality]}</Badge>
        <span className="ml-auto text-xs tabular-nums text-muted">
          幸运 {sign.luckyNumbers.join(" · ")}
        </span>
      </div>
    </CardLink>
  );
}
