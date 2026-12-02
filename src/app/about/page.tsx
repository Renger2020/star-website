import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import {
  CONTENT_BOUNDARIES,
  DISCLAIMER_LONG,
  siteConfig,
} from "@/lib/constants";

export const metadata: Metadata = {
  title: "关于与免责声明",
  description: `${siteConfig.name}的内容说明：数据来源、星座日期口径、内容边界与免责声明。所有内容均为娱乐性质创作。`,
  alternates: { canonical: "/about" },
  robots: { index: true, follow: true },
};

const sections = [
  { id: "about", title: "关于本站" },
  { id: "data", title: "数据与日期口径" },
  { id: "boundaries", title: "内容边界" },
  { id: "privacy", title: "隐私与本地存储" },
  { id: "disclaimer", title: "免责声明" },
] as const;

export default function AboutPage() {
  return (
    <PageContainer width="prose">
      <nav aria-label="本页目录" className="py-2">
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-star"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <h1 className="mt-6 text-2xl font-semibold text-fg sm:text-3xl">
        关于 {siteConfig.name}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted">
        一个轻量的中文星座内容站。目标是让你用 30 秒看懂今天的自己，而不是读一篇玄学长文。
      </p>

      <div className="mt-10 space-y-10">
        <section id="about" aria-labelledby="about-title">
          <h2 id="about-title" className="text-lg font-semibold text-fg">
            关于本站
          </h2>
          <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-muted">
            <p>
              本站提供四类内容：12 星座的性格与关系解读、每日运势指数、星座配对参考、以及按生日查询太阳星座的小工具。
              全部内容免费阅读，无需注册登录。
            </p>
            <p>
              {siteConfig.name}是独立运营的内容站，不是任何官方机构、协会或商业品牌的附属站点，
              也没有获得任何机构背书。
            </p>
          </div>
        </section>

        <section id="data" aria-labelledby="data-title">
          <h2 id="data-title" className="text-lg font-semibold text-fg">
            数据与日期口径
          </h2>
          <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-muted">
            <p>
              星座日期采用常见通行口径：白羊座 3 月 21 日–4 月 19 日、金牛座 4 月 20 日–5 月 20 日，依此类推；
              交界日按本站口径严格划定（例如 3 月 20 日归双鱼座，3 月 21 日归白羊座）。
            </p>
            <p>
              不同占星流派对交界日的归属可能相差一天，也有站点采用 3 月 20 日起算白羊的做法。
              若你查到不一致的结果，属于口径差异，不是计算错误。
            </p>
            <p>
              运势指数与配对分数由固定规则生成，用于表达倾向与节奏差异，
              <strong className="font-medium text-fg">
                不代表对真实事件的预测
              </strong>
              ，也不具备统计学意义。
            </p>
          </div>
        </section>

        <section id="boundaries" aria-labelledby="boundaries-title">
          <h2 id="boundaries-title" className="text-lg font-semibold text-fg">
            内容边界
          </h2>
          <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-muted">
            {CONTENT_BOUNDARIES.map((item) => (
              <li key={item} className="flex gap-2">
                <span aria-hidden="true" className="text-star">
                  ·
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="privacy" aria-labelledby="privacy-title">
          <h2 id="privacy-title" className="text-lg font-semibold text-fg">
            隐私与本地存储
          </h2>
          <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-muted">
            <p>
              本站不收集账号信息，也不要求你填写姓名、手机号或邮箱。生日查询在你的浏览器里完成计算，
              输入的生日<strong className="font-medium text-fg">不会上传到服务器</strong>。
            </p>
            <p>
              站点只在你的浏览器本地保存一项偏好：你选择的深浅色主题。
              清除浏览器数据即可删除，不会影响任何功能使用。
            </p>
            <p>本站不使用第三方统计、广告或追踪脚本。</p>
          </div>
        </section>

        <section id="disclaimer" aria-labelledby="disclaimer-title">
          <h2 id="disclaimer-title" className="text-lg font-semibold text-fg">
            免责声明
          </h2>
          <Card tone="outline" className="mt-3 border-warn/30 bg-warn/5">
            <p className="text-[15px] leading-relaxed text-fg">
              {DISCLAIMER_LONG}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              如果你正在经历健康、心理或财务上的困难，请寻求专业人士的帮助，而不是依赖星座内容。
            </p>
          </Card>
        </section>
      </div>

      <div className="mt-12 border-t border-line pt-6 text-sm text-muted">
        <p>内容更新：以页面实际展示为准，本站持续修订措辞与口径。</p>
        <p className="mt-2">
          另有疑问？
          <Link
            href="/"
            className="ml-1 text-star underline decoration-star/40 underline-offset-4"
          >
            回到首页
          </Link>
          ，或查看
          <Link
            href="/zodiac"
            className="mx-1 text-star underline decoration-star/40 underline-offset-4"
          >
            12 星座
          </Link>
          内容。
        </p>
      </div>
    </PageContainer>
  );
}
