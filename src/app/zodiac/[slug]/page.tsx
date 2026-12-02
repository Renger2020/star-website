import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SignSymbol } from "@/components/zodiac/sign-symbol";
import { SignGrid } from "@/components/zodiac/sign-grid";
import {
  listSignSlugs,
  zodiacRepository,
} from "@/lib/data/zodiac-repository";
import { signMetadata } from "@/lib/seo";
import { toSignCardData } from "@/lib/sign-card-data";
import {
  ELEMENT_META,
  MODALITY_HINT,
  MODALITY_LABEL,
  formatDateRange,
} from "@/lib/zodiac";
import { DISCLAIMER_SHORT } from "@/lib/constants";
import { JsonLd } from "@/components/seo/json-ld";
import {
  breadcrumbJsonLd,
  webPageJsonLd,
} from "@/lib/json-ld";

// 12 个星座在构建期全部预渲染；未知 slug 由 middleware 先拦掉返回 308
export const dynamicParams = false;

interface SignPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await listSignSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: SignPageProps): Promise<Metadata> {
  const { slug } = await params;
  const sign = await zodiacRepository.getSign(slug);
  if (!sign) return { title: "星座不存在" };
  return signMetadata(sign);
}

const sections = [
  { id: "personality", label: "性格" },
  { id: "love", label: "爱情" },
  { id: "career", label: "事业" },
  { id: "health", label: "健康" },
  { id: "lucky", label: "幸运提示" },
  { id: "related", label: "相关星座" },
] as const;

export default async function SignDetailPage({ params }: SignPageProps) {
  const { slug } = await params;
  const sign = await zodiacRepository.getSign(slug);
  if (!sign) notFound();

  const related = await zodiacRepository.getRelatedSigns(slug, 3);
  const element = ELEMENT_META[sign.element];

  return (
    <PageContainer>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首页", path: "/" },
          { name: "12 星座", path: "/zodiac" },
          { name: sign.nameZh, path: `/zodiac/${sign.slug}` },
        ])}
      />
      <JsonLd
        data={webPageJsonLd({
          name: `${sign.nameZh}性格、爱情与事业`,
          description: sign.shortDescription,
          path: `/zodiac/${sign.slug}`,
        })}
      />
      {/* 面包屑 */}
      <nav aria-label="面包屑" className="py-3 text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="transition-colors hover:text-star">
              首页
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/zodiac" className="transition-colors hover:text-star">
              12 星座
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-fg">
            {sign.nameZh}
          </li>
        </ol>
      </nav>

      {/* 头部 */}
      <Card tone="glow" padding="lg" className="animate-fade-up">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <SignSymbol symbol={sign.symbol} name={sign.nameZh} size="xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-2xl font-semibold text-fg sm:text-3xl">
                {sign.nameZh}
              </h1>
              <span className="text-sm text-muted" lang="en">
                {sign.nameEn}
              </span>
            </div>
            <p className="mt-1 text-sm tabular-nums text-muted">
              {formatDateRange(sign.dateRange)}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge tone={element.tone}>{element.label}</Badge>
              <Badge tone="neutral">{MODALITY_LABEL[sign.modality]}</Badge>
              <Badge tone="star">守护星 · {sign.rulingPlanet}</Badge>
              {sign.keywords.map((keyword) => (
                <Badge key={keyword} tone="accent">
                  {keyword}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-muted">
          {sign.shortDescription}
        </p>
      </Card>

      {/* 锚点导航 */}
      <nav aria-label="本页目录" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="inline-flex whitespace-nowrap rounded-full border border-line px-3 py-1 text-xs text-muted transition-colors hover:border-star/50 hover:text-star"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <article className="space-y-10">
          {/* 性格 */}
          <section id="personality" aria-labelledby="personality-title">
            <h2 id="personality-title" className="text-lg font-semibold text-fg">
              性格
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              {sign.personality.summary}
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Card tone="outline" padding="sm">
                <h3 className="text-sm font-semibold text-success">优势</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-muted">
                  {sign.personality.strengths.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span aria-hidden="true" className="text-success">
                        +
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
              <Card tone="outline" padding="sm">
                <h3 className="text-sm font-semibold text-warn">需要注意</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-muted">
                  {sign.personality.weaknesses.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span aria-hidden="true" className="text-warn">
                        !
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </section>

          {/* 爱情 */}
          <section id="love" aria-labelledby="love-title">
            <h2 id="love-title" className="text-lg font-semibold text-fg">
              爱情
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              {sign.love}
            </p>
          </section>

          {/* 事业 */}
          <section id="career" aria-labelledby="career-title">
            <h2 id="career-title" className="text-lg font-semibold text-fg">
              事业
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              {sign.career}
            </p>
          </section>

          {/* 健康 */}
          <section id="health" aria-labelledby="health-title">
            <h2 id="health-title" className="text-lg font-semibold text-fg">
              健康
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              {sign.health}
            </p>
          </section>

          {/* 幸运 */}
          <section id="lucky" aria-labelledby="lucky-title">
            <h2 id="lucky-title" className="text-lg font-semibold text-fg">
              幸运提示
            </h2>
            <Card tone="outline" className="mt-3">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted">幸运颜色</dt>
                  <dd className="mt-1 flex items-center gap-2 text-sm text-fg">
                    <span
                      aria-hidden="true"
                      className="inline-block h-5 w-5 rounded-full border border-line-strong"
                      style={{ backgroundColor: sign.luckyColor.hex }}
                    />
                    {sign.luckyColor.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">幸运数字</dt>
                  <dd className="mt-1 text-sm tabular-nums text-fg">
                    {sign.luckyNumbers.join(" · ")}
                  </dd>
                </div>
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                颜色与数字是内容的表达方式，不是开运手段。本站不销售任何相关商品。
              </p>
            </Card>
          </section>

          {/* 相关星座 */}
          <section id="related" aria-labelledby="related-title">
            <h2 id="related-title" className="text-lg font-semibold text-fg">
              同为{element.label}的星座
            </h2>
            <p className="mt-2 text-sm text-muted">
              {element.description}。同元素的星座通常更容易理解彼此的节奏。
            </p>
            <div className="mt-4">
              <SignGrid signs={related.map(toSignCardData)} columns={2} />
            </div>
          </section>
        </article>

        {/* 侧栏 */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Card tone="solid" padding="sm">
            <h2 className="text-sm font-semibold text-fg">基本信息</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">日期范围</dt>
                <dd className="tabular-nums text-fg">
                  {formatDateRange(sign.dateRange)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">元素</dt>
                <dd className="text-fg">{element.label}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-muted">形态</dt>
                <dd className="text-right text-fg">
                  {MODALITY_LABEL[sign.modality]}
                  <span className="block text-xs text-muted">
                    {MODALITY_HINT[sign.modality]}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">守护星</dt>
                <dd className="text-right text-fg">{sign.rulingPlanet}</dd>
              </div>
            </dl>
          </Card>

          <Card tone="outline" padding="sm">
            <h2 className="text-sm font-semibold text-fg">接下来看</h2>
            <div className="mt-3 flex flex-col gap-2">
              <ButtonLink href="/horoscope" size="sm" variant="secondary">
                今日运势
              </ButtonLink>
              <ButtonLink href="/match" size="sm" variant="secondary">
                星座配对
              </ButtonLink>
              <ButtonLink href="/birthday" size="sm" variant="ghost">
                生日查星座
              </ButtonLink>
            </div>
          </Card>

          <p className="px-1 text-xs leading-relaxed text-muted">
            {DISCLAIMER_SHORT}
            <Link
              href="/about"
              className="ml-1 whitespace-nowrap underline decoration-line-strong underline-offset-2"
            >
              查看说明
            </Link>
          </p>
        </aside>
      </div>
    </PageContainer>
  );
}
