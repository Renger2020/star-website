import Link from "next/link";
import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ZodiacExplorer } from "@/components/zodiac/zodiac-explorer";
import { zodiacRepository } from "@/lib/data/zodiac-repository";
import { zodiacListMetadata } from "@/lib/seo";
import { toSignCardData } from "@/lib/sign-card-data";
import { ELEMENT_META } from "@/lib/zodiac";
import type { ZodiacElement } from "@/types/zodiac";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";

export const metadata: Metadata = zodiacListMetadata;

export default async function ZodiacPage() {
  const signs = await zodiacRepository.listSigns();
  const items = signs.map(toSignCardData);

  return (
    <PageContainer>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首页", path: "/" },
          { name: "12 星座", path: "/zodiac" },
        ])}
      />
      <JsonLd
        data={webPageJsonLd({
          name: "12 星座性格与日期对照",
          description:
            "12 星座的日期范围、元素与守护星一览，点开查看性格、爱情、事业与幸运提示。",
          path: "/zodiac",
          type: "CollectionPage",
        })}
      />
      <div className="py-8">
        <header className="max-w-prose">
          <h1 className="text-2xl font-semibold text-fg sm:text-3xl">
            12 星座
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            每个星座的性格、关系与节奏都不一样。按元素筛选能更快找到感觉相近的星座——
            火象靠冲劲，土象靠耐力，风象靠信息，水象靠感受。
          </p>
        </header>

        <div className="mt-8">
          <ZodiacExplorer items={items} />
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <Card tone="outline">
            <h2 className="text-base font-semibold text-fg">日期口径说明</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              星座日期采用通行口径，交界日严格按本表划定（例如 3 月 20 日归双鱼座、3 月 21 日归白羊座）。
              不同流派可能相差一天，属于口径差异。
            </p>
            <p className="mt-3 text-sm text-muted">
              想确认自己的星座？
              <Link
                href="/birthday"
                className="ml-1 text-star underline decoration-star/40 underline-offset-4"
              >
                用生日查一下
              </Link>
            </p>
          </Card>

          <Card tone="outline">
            <h2 className="text-base font-semibold text-fg">四种元素</h2>
            <ul className="mt-2 space-y-2 text-sm">
              {(Object.keys(ELEMENT_META) as ZodiacElement[]).map((key) => (
                <li key={key} className="flex gap-2 text-muted">
                  <span className="w-10 shrink-0 font-medium text-fg">
                    {ELEMENT_META[key].label}
                  </span>
                  <span>{ELEMENT_META[key].description}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <ButtonLink href="/horoscope" variant="secondary" size="sm">
                查看今日运势
              </ButtonLink>
            </div>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
