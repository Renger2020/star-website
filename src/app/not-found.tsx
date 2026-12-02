import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { ButtonLink } from "@/components/ui/button";
import { CardLink } from "@/components/ui/card";
import { navItems, siteConfig } from "@/lib/constants";

export const metadata: Metadata = {
  title: "页面不存在",
  description: "你访问的页面不存在，可以从这里回到首页或浏览 12 星座。",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <PageContainer width="prose">
      <div className="py-16 text-center">
        <p className="text-5xl font-semibold tracking-widest text-star/80">
          404
        </p>
        <h1 className="mt-4 text-2xl font-semibold text-fg sm:text-3xl">
          这颗星不在星图上
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          你访问的页面可能已经调整过地址。下面这些入口应该能带你回去。
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/">回到首页</ButtonLink>
          <ButtonLink href="/zodiac" variant="secondary">
            浏览 12 星座
          </ButtonLink>
        </div>
      </div>

      <nav aria-label="其他入口" className="pb-8">
        <ul className="grid gap-3 sm:grid-cols-2">
          {navItems.map((item) => (
            <li key={item.href}>
              <CardLink href={item.href} padding="sm" className="h-full">
                <p className="text-sm font-medium text-fg">{item.label}</p>
                <p className="mt-1 text-xs text-muted">{item.description}</p>
              </CardLink>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-xs text-muted">
          <Link href="/about" className="underline underline-offset-4">
            {siteConfig.name}·关于与免责声明
          </Link>
        </p>
      </nav>
    </PageContainer>
  );
}
