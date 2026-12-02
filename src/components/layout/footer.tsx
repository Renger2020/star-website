import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import {
  DISCLAIMER_SHORT,
  navItems,
  secondaryNavItems,
  siteConfig,
} from "@/lib/constants";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-line bg-bg-soft/40">
      <PageContainer>
        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-fg">
              <span aria-hidden="true" className="text-star">
                ✦
              </span>
              {siteConfig.name}
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              {siteConfig.tagline}。12 星座性格、每日运势、星座配对与生日查星座，全部免费、无需注册。
            </p>
            <p className="max-w-xs text-xs leading-relaxed text-star/70">
              每一份运势，都是一封寄给今天的信。
            </p>
          </div>

          <nav aria-label="页脚导航">
            <h2 className="mb-3 text-xs font-semibold tracking-widest text-muted uppercase">
              浏览
            </h2>
            <ul className="space-y-2 text-sm">
              {[...navItems, ...secondaryNavItems].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted transition-colors hover:text-star"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-2">
            <h2 className="mb-3 text-xs font-semibold tracking-widest text-muted uppercase">
              内容说明
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              本站内容为娱乐性质创作，不提供命理诊断、预测服务，也不销售任何开运商品。
            </p>
            <p className="text-sm leading-relaxed text-muted">
              <Link
                href="/about"
                className="underline decoration-line-strong underline-offset-4 transition-colors hover:text-star"
              >
                阅读完整免责声明
              </Link>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-line py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.name} · {DISCLAIMER_SHORT}
          </p>
          <p aria-hidden="true" className="text-star/60">
            ✦ ✧ ✦
          </p>
        </div>
      </PageContainer>
    </footer>
  );
}
