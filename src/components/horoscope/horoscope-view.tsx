import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScoreBar } from "@/components/ui/score-bar";
import { SignSymbol } from "@/components/zodiac/sign-symbol";
import { DateTabs } from "@/components/horoscope/date-tabs";
import { LuckyPanel } from "@/components/horoscope/lucky-panel";
import { formatZhDate, relativeDayLabel } from "@/lib/date";
import { SCORE_LABELS } from "@/types/horoscope";
import type { Horoscope } from "@/types/horoscope";
import type { ZodiacSign } from "@/types/zodiac";
import { DISCLAIMER_SHORT } from "@/lib/constants";

export interface HoroscopeViewProps {
  sign: ZodiacSign;
  horoscope: Horoscope;
  today: string;
  /** 当前日期；本周视图传 null */
  activeDate: string | null;
  /** 首页/详情复用时可选隐藏 tabs */
  showTabs?: boolean;
}

const SCORE_ROWS = ["love", "career", "wealth", "health"] as const;

/** 运势详情主体：/[slug] 与 /[slug]/[date]、本周视图共用 */
export function HoroscopeView({
  sign,
  horoscope,
  today,
  activeDate,
  showTabs = true,
}: HoroscopeViewProps) {
  const isWeekly = horoscope.scope === "weekly";
  const relative = relativeDayLabel(horoscope.date, today);
  const dateLabel = isWeekly
    ? `${formatZhDate(horoscope.period!.start)} – ${formatZhDate(horoscope.period!.end)}`
    : `${relative ?? ""} ${formatZhDate(horoscope.date)}`.trim();

  return (
    <div className="space-y-6">
      {showTabs ? (
        <DateTabs
          slug={sign.slug}
          activeDate={activeDate}
          today={today}
        />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card tone="glow" padding="lg" className="animate-fade-up">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <SignSymbol symbol={sign.symbol} name={sign.nameZh} size="lg" />
              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-semibold text-fg sm:text-2xl">
                  {sign.nameZh}
                  {isWeekly ? "本周运势" : "今日运势"}
                </h1>
                <p className="mt-1 text-sm tabular-nums text-muted">{dateLabel}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {horoscope.keywords.map((keyword) => (
                    <Badge key={keyword} tone="accent">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="text-center sm:text-right">
                <p className="text-4xl font-semibold tabular-nums text-star">
                  {horoscope.scores.overall}
                </p>
                <p className="text-xs text-muted">{SCORE_LABELS.overall}</p>
              </div>
            </div>
            <p className="mt-5 border-t border-line pt-4 text-[15px] leading-relaxed text-muted">
              {horoscope.summary}
            </p>
          </Card>

          <Card tone="solid">
            <h2 className="text-base font-semibold text-fg">
              五项指数
              <span className="ml-2 text-xs font-normal text-muted">
                0–100，越高表示状态越顺
              </span>
            </h2>
            <div className="mt-4 space-y-3">
              <ScoreBar label={SCORE_LABELS.overall} value={horoscope.scores.overall} />
              <div className="grid gap-3 sm:grid-cols-2">
                {SCORE_ROWS.map((key) => (
                  <ScoreBar
                    key={key}
                    label={SCORE_LABELS[key]}
                    value={horoscope.scores[key]}
                  />
                ))}
              </div>
            </div>
          </Card>

          <section aria-labelledby="sections-title" className="space-y-4">
            <h2 id="sections-title" className="text-base font-semibold text-fg">
              分项解读
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {SCORE_ROWS.map((key) => (
                <Card key={key} tone="outline" padding="sm">
                  <h3 className="flex items-center justify-between text-sm font-semibold text-fg">
                    {SCORE_LABELS[key]}
                    <span className="text-xs font-normal tabular-nums text-muted">
                      {horoscope.scores[key]}
                    </span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {horoscope.sections[key]}
                  </p>
                </Card>
              ))}
            </div>
          </section>

          <p className="text-xs leading-relaxed text-muted">
            {DISCLAIMER_SHORT}
            <Link
              href="/about"
              className="ml-1 whitespace-nowrap underline decoration-line-strong underline-offset-2"
            >
              查看说明
            </Link>
          </p>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <LuckyPanel lucky={horoscope.lucky} />

          <Card tone="solid" padding="sm">
            <h2 className="text-sm font-semibold text-fg">
              {isWeekly ? "本周契合" : "今日契合"}
            </h2>
            <SimilarSignRow label="契合星座" slug={horoscope.compatibleSign} />
            <SimilarSignRow label="需留意" slug={horoscope.avoidSign} />
          </Card>

          <Card tone="outline" padding="sm">
            <h2 className="text-sm font-semibold text-fg">继续看</h2>
            <div className="mt-3 flex flex-col gap-2">
              <ButtonLink href={`/zodiac/${sign.slug}`} size="sm" variant="secondary">
                了解{sign.nameZh}性格
              </ButtonLink>
              <ButtonLink href="/horoscope" size="sm" variant="secondary">
                12 星座今日总览
              </ButtonLink>
              <ButtonLink href="/match" size="sm" variant="ghost">
                星座配对
              </ButtonLink>
            </div>
          </Card>

          <p className="px-1 text-xs leading-relaxed text-muted">
            运势按日期自动生成，每天 0 点切换；同一日期反复查看结果一致。
          </p>
        </aside>
      </div>
    </div>
  );
}

/** 契合/留意星座的一行展示（只显示名字与链接，避免拉取完整数据） */
function SimilarSignRow({ label, slug }: { label: string; slug: string }) {
  return (
    <div className="mt-2 flex items-center justify-between gap-2 text-sm">
      <span className="text-muted">{label}</span>
      <Link
        href={`/horoscope/${slug}`}
        className="text-star underline decoration-star/40 underline-offset-4"
      >
        {slugName(slug)}
      </Link>
    </div>
  );
}

const SLUG_NAMES: Record<string, string> = {
  aries: "白羊座",
  taurus: "金牛座",
  gemini: "双子座",
  cancer: "巨蟹座",
  leo: "狮子座",
  virgo: "处女座",
  libra: "天秤座",
  scorpio: "天蝎座",
  sagittarius: "射手座",
  capricorn: "摩羯座",
  aquarius: "水瓶座",
  pisces: "双鱼座",
};

function slugName(slug: string): string {
  return SLUG_NAMES[slug] ?? slug;
}
