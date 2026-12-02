import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { BirthdayForm } from "@/components/birthday/birthday-form";
import { Card } from "@/components/ui/card";
import { zodiacRepository } from "@/lib/data/zodiac-repository";
import { DISCLAIMER_SHORT, siteConfig } from "@/lib/constants";

export const metadata: Metadata = {
  title: "生日查星座",
  description:
    "输入出生月日，立即查看你的太阳星座、日期范围与性格要点。计算在浏览器本地完成，生日不会上传，交界日会给出提示。",
  keywords: ["生日查星座", "我是什么星座", "星座查询", "太阳星座"],
  alternates: { canonical: "/birthday" },
  openGraph: {
    type: "website",
    title: `生日查星座 · ${siteConfig.name}`,
    description: "输入出生月日，立即查看你的星座。本地计算，不上传生日。",
    url: "/birthday",
    siteName: siteConfig.name,
    locale: "zh_CN",
  },
};

export default async function BirthdayPage() {
  const signs = await zodiacRepository.listSigns();
  const items = signs.map((sign) => ({
    slug: sign.slug,
    nameZh: sign.nameZh,
    symbol: sign.symbol,
    element: sign.element,
    dateRange: sign.dateRange,
    keywords: sign.keywords,
    shortDescription: sign.shortDescription,
  }));

  return (
    <PageContainer width="prose">
      <div className="py-8">
        <header>
          <h1 className="text-2xl font-semibold text-fg sm:text-3xl">
            生日查星座
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            输入出生月日，立刻知道你的太阳星座。不需要填年份、姓名或联系方式，
            计算全部在浏览器里完成。
          </p>
        </header>

        <Card tone="solid" className="mt-6">
          <BirthdayForm signs={items} />
        </Card>

        <div className="mt-8 space-y-4">
          <Card tone="outline" padding="sm">
            <h2 className="text-sm font-semibold text-fg">日期口径</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              本站采用通行口径：白羊 3/21 起、金牛 4/20 起、双子 5/21 起、巨蟹 6/22 起、
              狮子 7/23 起、处女 8/23 起、天秤 9/23 起、天蝎 10/24 起、射手 11/23 起、
              摩羯 12/22 起、水瓶 1/20 起、双鱼 2/19 起。
              交界日按上表严格闭合，所以 3/20 属双鱼、3/21 属白羊。
            </p>
            <p className="mt-2 text-xs text-muted">
              不同流派可能相差一天。若结果与你以往查到的不一致，多半是口径差异。
            </p>
          </Card>

          <Card tone="outline" padding="sm">
            <h2 className="text-sm font-semibold text-fg">只看太阳星座，够吗</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              够用来了解一个大致轮廓。更细的解读会用到上升、月亮等更多信息，
              但这些需要准确的出生时间与地点，不在本站当前范围内——我们不做「算得很准」的承诺。
            </p>
            <p className="mt-3 text-sm">
              <Link
                href="/zodiac"
                className="text-star underline decoration-star/40 underline-offset-4"
              >
                查看 12 星座完整解析
              </Link>
            </p>
          </Card>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-muted">
          {DISCLAIMER_SHORT}
          <Link
            href="/about"
            className="ml-1 underline decoration-line-strong underline-offset-2"
          >
            查看完整说明
          </Link>
        </p>
      </div>
    </PageContainer>
  );
}
