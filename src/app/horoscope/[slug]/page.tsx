import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { HoroscopeView } from "@/components/horoscope/horoscope-view";
import { horoscopeRepository } from "@/lib/data/horoscope-repository";
import { listSignSlugs } from "@/lib/data/zodiac-repository";
import { formatDateRangeCompact } from "@/lib/zodiac";
import { todayIso } from "@/lib/date";
import { siteConfig } from "@/lib/constants";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/json-ld";

export const revalidate = 3600;
export const dynamicParams = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await listSignSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await horoscopeRepository.getDailyBySlug(slug);
  if (!result) return { title: "星座不存在" };
  const { sign } = result;
  const title = `${sign.nameZh}今日运势`;
  const description = `${sign.nameZh}（${formatDateRangeCompact(sign.dateRange)}）今日运势：综合、爱情、事业、财运、健康五项指数与幸运提示。也可按日期查看昨天、明天与本周。`;

  return {
    title,
    description,
    keywords: [`${sign.nameZh}今日运势`, `${sign.nameZh}运势`, "星座运势"],
    alternates: { canonical: `/horoscope/${sign.slug}` },
    openGraph: {
      type: "article",
      title: `${title} · ${siteConfig.name}`,
      description,
      url: `/horoscope/${sign.slug}`,
      siteName: siteConfig.name,
      locale: "zh_CN",
    },
  };
}

export default async function SignHoroscopePage({ params }: PageProps) {
  const { slug } = await params;
  const result = await horoscopeRepository.getDailyBySlug(slug);
  if (!result) notFound();

  const today = todayIso();

  return (
    <PageContainer>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首页", path: "/" },
          { name: "今日运势", path: "/horoscope" },
          { name: result.sign.nameZh, path: `/horoscope/${result.sign.slug}` },
        ])}
      />
      <JsonLd
        data={webPageJsonLd({
          name: `${result.sign.nameZh}今日运势`,
          description: result.sign.shortDescription,
          path: `/horoscope/${result.sign.slug}`,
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
            <Link href="/horoscope" className="transition-colors hover:text-star">
              今日运势
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-fg">
            {result.sign.nameZh}
          </li>
        </ol>
      </nav>

      <HoroscopeView
        sign={result.sign}
        horoscope={result.horoscope}
        today={today}
        activeDate={today}
      />
    </PageContainer>
  );
}
