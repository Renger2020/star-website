import type { ZodiacSign } from "@/types/zodiac";

/** 卡片只需要展示字段，避免把长文一起传给客户端组件 */
export type SignCardData = Pick<
  ZodiacSign,
  | "slug"
  | "nameZh"
  | "nameEn"
  | "symbol"
  | "dateRange"
  | "element"
  | "modality"
  | "shortDescription"
  | "luckyNumbers"
>;

export function toSignCardData(sign: ZodiacSign): SignCardData {
  return {
    slug: sign.slug,
    nameZh: sign.nameZh,
    nameEn: sign.nameEn,
    symbol: sign.symbol,
    dateRange: sign.dateRange,
    element: sign.element,
    modality: sign.modality,
    shortDescription: sign.shortDescription,
    luckyNumbers: sign.luckyNumbers,
  };
}
