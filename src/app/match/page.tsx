import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { SignPicker } from "@/components/match/sign-picker";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SignSymbol } from "@/components/zodiac/sign-symbol";
import { compatibilityRepository } from "@/lib/data/compatibility-repository";
import { zodiacRepository } from "@/lib/data/zodiac-repository";
import { LEVEL_LABELS } from "@/types/compatibility";
import { DISCLAIMER_SHORT, siteConfig } from "@/lib/constants";

export const metadata: Metadata = {
  title: "星座配对",
  description:
    "选择两个星座，查看匹配分数、相处优势与需要留意的摩擦点。支持情侣、朋友、同事三种关系视角，共 78 组组合。",
  keywords: ["星座配对", "星座匹配", "两个星座配吗", "星座合盘"],
  alternates: { canonical: "/match" },
  openGraph: {
    type: "website",
    title: `星座配对 · ${siteConfig.name}`,
    description: "选两个星座，看匹配分数、相处优势与摩擦点。",
    url: "/match",
    siteName: siteConfig.name,
    locale: "zh_CN",
  },
};

export default async function MatchPage() {
  const [signs, featured] = await Promise.all([
    zodiacRepository.listSigns(),
    compatibilityRepository.listFeatured(),
  ]);

  const pickerSigns = signs.map((sign) => ({
    slug: sign.slug,
    nameZh: sign.nameZh,
    symbol: sign.symbol,
  }));

  return (
    <PageContainer>
      <div className="py-8">
        <header className="max-w-prose">
          <h1 className="text-2xl font-semibold text-fg sm:text-3xl">星座配对</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            选两个星座，看看你们的相处方式、默契点与容易卡住的地方。
            同一个星座之间也可以看——两个人都是白羊，和「白羊配天蝎」是两回事。
          </p>
        </header>

        <div className="mt-6 max-w-2xl">
          <SignPicker signs={pickerSigns} />
        </div>

        <section aria-labelledby="featured-title" className="mt-10">
          <h2 id="featured-title" className="text-lg font-semibold text-fg">
            常被问到的组合
          </h2>
          <p className="mt-1 text-sm text-muted">
            不是排行榜，只是站内搜索里出现较多的几组。
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => {
              const content = item.compatibility.relations.romantic;
              return (
                <li key={item.compatibility.key}>
                  <Link
                    href={`/match/${item.compatibility.key}`}
                    className="group flex items-center gap-3 rounded-card border border-line bg-surface/80 p-4 transition-colors hover:border-star/60 hover:bg-surface-2"
                  >
                    <SignSymbol
                      symbol={item.signA.symbol}
                      name={item.signA.nameZh}
                      size="sm"
                    />
                    <span aria-hidden="true" className="text-xs text-muted">
                      ×
                    </span>
                    <SignSymbol
                      symbol={item.signB.symbol}
                      name={item.signB.nameZh}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-fg">
                        {item.signA.nameZh} × {item.signB.nameZh}
                      </p>
                      <p className="text-xs text-muted">{content.headline}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold tabular-nums text-star">
                        {content.scores.overall}
                      </p>
                      <p className="text-[10px] text-muted">
                        {LEVEL_LABELS[content.level]}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <Card tone="outline">
            <h2 className="text-base font-semibold text-fg">分数怎么来的</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              先看两个星座的元素关系（火、土、风、水），再结合「开创 / 固定 / 变动」的节奏差异，
              最后给出情侣、朋友、同事三种视角下不同的分数与解读。
            </p>
            <p className="mt-3 text-xs text-muted">
              分数是内容表达，不代表关系的好坏判定——同一对星座，不同的人会走出完全不同的结果。
            </p>
          </Card>
          <Card tone="outline">
            <h2 className="text-base font-semibold text-fg">还可以看</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li>
                <Link
                  href="/zodiac"
                  className="text-star underline decoration-star/40 underline-offset-4"
                >
                  12 星座性格解析
                </Link>
              </li>
              <li>
                <Link
                  href="/horoscope"
                  className="text-star underline decoration-star/40 underline-offset-4"
                >
                  今日运势
                </Link>
              </li>
              <li>
                <Link
                  href="/birthday"
                  className="text-star underline decoration-star/40 underline-offset-4"
                >
                  生日查星座
                </Link>
              </li>
            </ul>
            <p className="mt-4 text-xs text-muted">{DISCLAIMER_SHORT}</p>
          </Card>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Badge tone="neutral">78 组组合</Badge>
          <Badge tone="neutral">3 种关系视角</Badge>
          <Badge tone="neutral">结果可分享</Badge>
        </div>
      </div>
    </PageContainer>
  );
}
