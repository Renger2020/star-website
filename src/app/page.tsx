import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionTitle } from "@/components/ui/section-title";
import { SignGrid } from "@/components/zodiac/sign-grid";
import { zodiacRepository } from "@/lib/data/zodiac-repository";
import { toSignCardData } from "@/lib/sign-card-data";
import { DISCLAIMER_SHORT, siteConfig } from "@/lib/constants";

export const metadata: Metadata = {
  title: `${siteConfig.name} · ${siteConfig.tagline}`,
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

const highlights = [
  {
    title: "12 星座百科",
    description: "性格底色、爱情与事业倾向、幸运色与幸运数字，一页读完。",
    href: "/zodiac",
    meta: "12 个星座",
  },
  {
    title: "每日运势",
    description: "综合、爱情、事业、财运、健康五项指数，附今日幸运提示。",
    href: "/horoscope",
    meta: "每天更新",
  },
  {
    title: "星座配对",
    description: "选两个星座，看匹配分数、相处优势与需要注意的摩擦点。",
    href: "/match",
    meta: "78 组合",
  },
] as const;

export default async function HomePage() {
  const signs = await zodiacRepository.listSigns();
  const signCards = signs.map(toSignCardData);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <PageContainer>
          <div className="mx-auto max-w-2xl py-12 text-center sm:py-16">
            <Badge tone="star" className="mb-5">
              ✦ 今日星象已更新
            </Badge>
            <h1 className="text-3xl font-semibold text-balance text-fg sm:text-4xl">
              30 秒看懂今天的自己
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted">
              {siteConfig.name}为中文用户提供轻量的星座内容：12 星座性格解析、每日运势、星座配对与生日查星座。
              无需注册，打开就能看。
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/horoscope" size="lg">
                查看今日运势
              </ButtonLink>
              <ButtonLink href="/birthday" size="lg" variant="secondary">
                生日查星座
              </ButtonLink>
            </div>
            <p className="mt-6 text-xs text-muted">{DISCLAIMER_SHORT}</p>
          </div>
        </PageContainer>
      </section>

      {/* 三大功能入口 */}
      <section aria-labelledby="highlights-heading" className="py-4">
        <PageContainer>
          <h2 id="highlights-heading" className="sr-only">
            核心功能
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {highlights.map((item) => (
              <Card key={item.href} tone="glow" className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-fg">
                    {item.title}
                  </h3>
                  <Badge tone="neutral">{item.meta}</Badge>
                </div>
                <p className="text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
                <Link
                  href={item.href}
                  className="mt-1 inline-flex w-fit items-center gap-1 text-sm font-medium text-star transition-colors hover:text-star/80"
                >
                  进入
                  <span aria-hidden="true">→</span>
                </Link>
              </Card>
            ))}
          </div>
        </PageContainer>
      </section>

      {/* 12 星座快捷入口 */}
      <section aria-labelledby="signs-heading" className="py-6">
        <PageContainer>
          <SectionTitle
            as="h2"
            id="signs-heading"
            title="12 星座快捷入口"
            description="不知道自己是哪个座？先看日期范围，或直接用生日查。"
            action={
              <Link
                href="/zodiac"
                className="text-sm font-medium text-star transition-colors hover:text-star/80"
              >
                全部星座 →
              </Link>
            }
          />
          <SignGrid signs={signCards} columns={4} />
        </PageContainer>
      </section>

      {/* 说明区块（M1 起保留的产品口径） */}
      <section aria-labelledby="about-heading" className="py-10">
        <PageContainer>
          <Card tone="outline" padding="lg">
            <h2
              id="about-heading"
              className="text-lg font-semibold text-fg sm:text-xl"
            >
              这里是怎样的一个星座站
            </h2>
            <div className="mt-3 grid gap-4 text-sm leading-relaxed text-muted sm:grid-cols-2">
              <p>
                内容全部原创撰写，围绕 12 星座的性格、关系与节奏展开，不堆砌玄学术语，也不承诺预测准确。
              </p>
              <p>
                我们不提供命理诊断、不销售开运商品、不撮合真人咨询，也不使用任何机构或权威认证的名义。
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/about" variant="secondary" size="sm">
                数据与免责说明
              </ButtonLink>
              <ButtonLink href="/zodiac" variant="ghost" size="sm">
                浏览全部星座
              </ButtonLink>
            </div>
          </Card>
        </PageContainer>
      </section>
    </>
  );
}
