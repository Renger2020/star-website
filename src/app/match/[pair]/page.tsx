import type { Metadata } from "next";
import Link from "next/link";
import { permanentRedirect } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { RelationTabs } from "@/components/match/relation-tabs";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SignSymbol } from "@/components/zodiac/sign-symbol";
import {
  allPairKeys,
  parsePairKey,
} from "@/lib/compatibility";
import { compatibilityRepository } from "@/lib/data/compatibility-repository";
import { ELEMENT_META, formatDateRangeCompact } from "@/lib/zodiac";
import { DISCLAIMER_SHORT, DISCLAIMER_LONG, siteConfig } from "@/lib/constants";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";

interface PageProps {
  params: Promise<{ pair: string }>;
}

export async function generateStaticParams() {
  return allPairKeys().map((pair) => ({ pair }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { pair } = await params;
  const parsed = parsePairKey(pair);
  if (!parsed) return { title: "配对不存在", robots: { index: false } };
  const result = await compatibilityRepository.getByKey(parsed.key);
  if (!result) return { title: "配对不存在", robots: { index: false } };

  const { signA, signB, compatibility } = result;
  const headline =
    signA.slug === signB.slug
      ? `${signA.nameZh}与${signB.nameZh}（同星座）配对`
      : `${signA.nameZh}和${signB.nameZh}配对`;
  const romantic = compatibility.relations.romantic;

  return {
    title: headline,
    description: `${headline}：匹配度 ${romantic.scores.overall} 分（${romantic.headline}）。${romantic.summary.slice(0, 76)}`,
    keywords: [
      `${signA.nameZh}和${signB.nameZh}`,
      `${signA.nameZh}${signB.nameZh}配对`,
      "星座配对",
    ],
    alternates: { canonical: `/match/${compatibility.key}` },
    openGraph: {
      type: "article",
      title: `${headline} · ${siteConfig.name}`,
      description: `匹配度 ${romantic.scores.overall} 分，${romantic.headline}。`,
      url: `/match/${compatibility.key}`,
      siteName: siteConfig.name,
      locale: "zh_CN",
      images: [
        {
          url: "/og/match.png",
          width: 1200,
          height: 630,
          alt: `${signA.nameZh} × ${signB.nameZh} 星座配对`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${headline} · ${siteConfig.name}`,
      description: `匹配度 ${romantic.scores.overall} 分，${romantic.headline}。`,
      images: ["/og/match.png"],
    },
  };
}

export default async function MatchPairPage({ params }: PageProps) {
  const { pair } = await params;
  const parsed = parsePairKey(pair);
  // 非法 key 回到配对入口（用重定向保证 HTTP 语义正确，不留软 404）
  if (!parsed) permanentRedirect("/match");
  // 非规范顺序（如 scorpio-aries）统一跳转到规范地址，避免重复内容
  if (!parsed.canonical) permanentRedirect(`/match/${parsed.key}`);

  const result = await compatibilityRepository.getByKey(parsed.key);
  if (!result) permanentRedirect("/match");

  const { signA, signB, compatibility } = result;
  const sameSign = signA.slug === signB.slug;
  const elementA = ELEMENT_META[signA.element];
  const elementB = ELEMENT_META[signB.element];

  return (
    <PageContainer>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首页", path: "/" },
          { name: "星座配对", path: "/match" },
          {
            name: `${signA.nameZh} × ${signB.nameZh}`,
            path: `/match/${compatibility.key}`,
          },
        ])}
      />
      <JsonLd
        data={webPageJsonLd({
          name: `${signA.nameZh}和${signB.nameZh}配对`,
          description: compatibility.relations.romantic.summary.slice(0, 120),
          path: `/match/${compatibility.key}`,
        })}
      />
      <nav aria-label="面包屑" className="py-3 text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="transition-colors hover:text-star">
              首页
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/match" className="transition-colors hover:text-star">
              星座配对
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-fg">
            {signA.nameZh} × {signB.nameZh}
          </li>
        </ol>
      </nav>

      <Card tone="glow" padding="lg" className="animate-fade-up">
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8">
          <SignLink sign={signA} />
          <div className="text-center">
            <p className="text-2xl text-star" aria-hidden="true">
              {sameSign ? "＝" : "×"}
            </p>
            <p className="mt-1 text-xs text-muted">
              {sameSign ? "同一个星座" : compatibility.relations.romantic.headline}
            </p>
          </div>
          <SignLink sign={signB} />
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-1.5">
          <Badge tone={elementA.tone}>{elementA.label}</Badge>
          <Badge tone={elementB.tone}>{elementB.label}</Badge>
          <Badge tone="neutral">共 3 种关系视角</Badge>
        </div>

        <h1 className="mt-5 text-center text-xl font-semibold text-fg sm:text-2xl">
          {signA.nameZh}和{signB.nameZh}配对
        </h1>
      </Card>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <RelationTabs
            relations={compatibility.relations}
            nameA={signA.nameZh}
            nameB={signB.nameZh}
          />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Card tone="solid" padding="sm">
            <h2 className="text-sm font-semibold text-fg">两个星座</h2>
            <ul className="mt-3 space-y-3 text-sm">
              {[signA, signB].map((sign) => (
                <li key={sign.slug} className="flex items-center gap-2">
                  <SignSymbol symbol={sign.symbol} name={sign.nameZh} size="sm" />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/zodiac/${sign.slug}`}
                      className="text-fg underline decoration-line-strong underline-offset-4"
                    >
                      {sign.nameZh}
                    </Link>
                    <p className="text-xs tabular-nums text-muted">
                      {formatDateRangeCompact(sign.dateRange)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card tone="outline" padding="sm">
            <h2 className="text-sm font-semibold text-fg">换一组看看</h2>
            <div className="mt-3 flex flex-col gap-2">
              <ButtonLink href="/match" size="sm" variant="secondary">
                重新选择星座
              </ButtonLink>
              <ButtonLink
                href={`/horoscope/${signA.slug}`}
                size="sm"
                variant="ghost"
              >
                {signA.nameZh}今日运势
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

      <p className="mt-10 max-w-prose text-xs leading-relaxed text-muted">
        {DISCLAIMER_LONG}
      </p>
    </PageContainer>
  );
}

function SignLink({
  sign,
}: {
  sign: {
    slug: string;
    nameZh: string;
    symbol: string;
  };
}) {
  return (
    <Link
      href={`/zodiac/${sign.slug}`}
      className="flex flex-col items-center gap-2 text-center"
    >
      <SignSymbol symbol={sign.symbol} name={sign.nameZh} size="lg" />
      <span className="text-sm font-medium text-fg">{sign.nameZh}</span>
    </Link>
  );
}
