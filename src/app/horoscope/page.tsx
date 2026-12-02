import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { HoroscopeCard } from "@/components/horoscope/horoscope-card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { horoscopeRepository } from "@/lib/data/horoscope-repository";
import { formatZhDate, todayIso } from "@/lib/date";
import { siteConfig } from "@/lib/constants";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "12 星座今日运势",
  description:
    "12 星座今日运势指数：综合、爱情、事业、财运、健康五项分数，附今日幸运颜色、数字与状态最佳时段。每天 0 点更新。",
  keywords: ["今日运势", "12 星座运势", "星座运势指数", "今天运势"],
  alternates: { canonical: "/horoscope" },
  openGraph: {
    type: "website",
    title: `12 星座今日运势 · ${siteConfig.name}`,
    description: "12 星座今日运势指数与幸运提示，每天 0 点更新。",
    url: "/horoscope",
    siteName: siteConfig.name,
    locale: "zh_CN",
  },
};

export default async function HoroscopeIndexPage() {
  const today = todayIso();
  const list = await horoscopeRepository.listDaily(today);

  return (
    <PageContainer>
      <div className="py-8">
        <header className="max-w-prose">
          <p className="text-xs text-muted">{formatZhDate(today)}</p>
          <h1 className="mt-1 text-2xl font-semibold text-fg sm:text-3xl">
            12 星座今日运势
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            按综合分从高到低排列。分数越高表示当天的状态越顺，不代表会发生具体的事。
            点开任意星座可以看完整的分项解读，也可以按日期回看或查看本周。
          </p>
        </header>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Badge tone="star">今天 0 点已更新</Badge>
          <Badge tone="neutral">每天 0 点切换</Badge>
        </div>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((item, index) => (
            <li key={item.sign.slug}>
              <HoroscopeCard
                sign={item.sign}
                horoscope={item.horoscope}
                rank={index + 1}
                today={today}
                className="h-full"
              />
            </li>
          ))}
        </ul>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <Card tone="outline">
            <h2 className="text-base font-semibold text-fg">怎么看这份分数</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-muted">
              <li>· 80 分以上：状态在线，适合推进重要的事</li>
              <li>· 60–79 分：平稳，按计划走就好</li>
              <li>· 60 分以下：偏钝，适合整理与休息</li>
              <li>· 五个维度独立计算，不互相抵消</li>
            </ul>
            <p className="mt-3 text-xs text-muted">
              分数按日期生成，同一天反复查看结果一致。
            </p>
          </Card>

          <Card tone="outline">
            <h2 className="text-base font-semibold text-fg">下一步</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              想看某个星座的历史与本周？从星座入口进入即可切换日期。
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/zodiac" size="sm" variant="secondary">
                浏览 12 星座
              </ButtonLink>
              <ButtonLink href="/match" size="sm" variant="secondary">
                星座配对
              </ButtonLink>
              <Link
                href="/birthday"
                className="inline-flex h-9 items-center rounded-full px-4 text-sm text-muted transition-colors hover:text-star"
              >
                生日查星座
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
