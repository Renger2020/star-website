import type { Metadata } from "next";
import { siteConfig } from "@/lib/constants";
import { formatDateRange, formatDateRangeCompact } from "@/lib/zodiac";
import type { ZodiacSign } from "@/types/zodiac";

/** 星座详情页 metadata：标题短、描述带日期与核心字段，便于搜索结果点击 */
export function signMetadata(sign: ZodiacSign): Metadata {
  const title = `${sign.nameZh}性格、爱情与事业`;
  const description = `${sign.nameZh}（${formatDateRangeCompact(sign.dateRange)}）：${sign.shortDescription} 包含性格优势与需要注意的地方、爱情与事业倾向、健康提醒，以及幸运颜色与数字。`;
  const path = `/zodiac/${sign.slug}`;

  return {
    title,
    description,
    keywords: [
      sign.nameZh,
      `${sign.nameZh}性格`,
      `${sign.nameZh}爱情`,
      `${sign.nameZh}运势`,
      `${sign.nameZh}日期`,
      ...sign.keywords,
    ],
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      title: `${title} · ${siteConfig.name}`,
      description,
      url: path,
      siteName: siteConfig.name,
      locale: "zh_CN",
      images: [
        {
          url: `/og/zodiac/${sign.slug}.png`,
          width: 1200,
          height: 630,
          alt: `${sign.nameZh} · ${formatDateRange(sign.dateRange)}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${siteConfig.name}`,
      description,
      images: [`/og/zodiac/${sign.slug}.png`],
    },
  };
}

/** 星座列表页 metadata */
export const zodiacListMetadata: Metadata = {
  title: "12 星座性格与日期对照",
  description:
    "12 星座的日期范围、元素与守护星一览，点开任意星座查看性格优势、爱情与事业倾向、幸运颜色与数字。",
  keywords: ["12 星座", "星座日期", "星座性格", "星座列表", "火象土象风象水象"],
  alternates: { canonical: "/zodiac" },
  openGraph: {
    type: "website",
    title: `12 星座性格与日期对照 · ${siteConfig.name}`,
    description:
      "12 星座的日期范围、元素与守护星一览，点开查看性格、爱情、事业与幸运提示。",
    url: "/zodiac",
    siteName: siteConfig.name,
    locale: "zh_CN",
    images: [
      {
        url: "/og/default.png",
        width: 1200,
        height: 630,
        alt: "12 星座性格与日期对照",
      },
    ],
  },
};

/** 详情页顶部的日期口径提示文案 */
export function dateRangeHint(sign: ZodiacSign): string {
  return `${sign.nameZh}对应 ${formatDateRange(sign.dateRange)}。交界日的归属在不同流派间可能相差一天。`;
}
