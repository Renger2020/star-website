import type { Metadata } from "next";
import Link from "next/link";
import { permanentRedirect } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { HoroscopeView } from "@/components/horoscope/horoscope-view";
import { horoscopeRepository } from "@/lib/data/horoscope-repository";
import {
  formatZhDate,
  isIsoDate,
  isWithinDateWindow,
  todayIso,
} from "@/lib/date";
import { siteConfig } from "@/lib/constants";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string; date: string }>;
}

/** date 段既可以是 YYYY-MM-DD，也可以是 "week"（本周视图） */
async function resolve(slug: string, date: string) {
  if (date === "week") {
    return horoscopeRepository.getWeeklyBySlug(slug);
  }
  if (!isIsoDate(date) || !isWithinDateWindow(date)) {
    return null;
  }
  return horoscopeRepository.getDailyBySlug(slug, date);
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug, date } = await params;
  const result = await resolve(slug, date);
  if (!result) {
    return { title: "运势页不存在", robots: { index: false, follow: false } };
  }

  const { sign, horoscope } = result;
  const label =
    date === "week"
      ? `${horoscope.period!.start} 至 ${horoscope.period!.end} 本周`
      : formatZhDate(horoscope.date);
  const title = `${sign.nameZh}${label}运势`;

  return {
    title,
    description: `${sign.nameZh}在${label}的运势：综合 ${horoscope.scores.overall} 分，${horoscope.summary.slice(0, 80)}`,
    // 日期页不进索引，统一指向该星座的今日页，避免低质量长尾页
    robots: { index: false, follow: true },
    alternates: { canonical: `/horoscope/${sign.slug}` },
    openGraph: {
      type: "article",
      title: `${title} · ${siteConfig.name}`,
      url: `/horoscope/${sign.slug}`,
      siteName: siteConfig.name,
      locale: "zh_CN",
    },
  };
}

export default async function SignHoroscopeDatePage({ params }: PageProps) {
  const { slug, date } = await params;
  const result = await resolve(slug, date);
  // 非法/超窗口/未知星座统一回落到列表页。
  // 用永久重定向而非 notFound()：动态路由在流式渲染中调用 notFound() 会返回 200，
  // 301/308 才是正确的语义，也不会给搜索引擎留下软 404。
  if (!result) permanentRedirect("/horoscope");

  const today = todayIso();
  const isWeek = date === "week";

  return (
    <PageContainer>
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
          <li>
            <Link
              href={`/horoscope/${result.sign.slug}`}
              className="transition-colors hover:text-star"
            >
              {result.sign.nameZh}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-fg">
            {isWeek ? "本周" : formatZhDate(date)}
          </li>
        </ol>
      </nav>

      <HoroscopeView
        sign={result.sign}
        horoscope={result.horoscope}
        today={today}
        activeDate={isWeek ? null : date}
      />
    </PageContainer>
  );
}
