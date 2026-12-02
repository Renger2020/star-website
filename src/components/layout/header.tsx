"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { navItems, secondaryNavItems, siteConfig } from "@/lib/constants";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <PageContainer>
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg py-1 text-base font-semibold tracking-tight text-fg"
            aria-label={`${siteConfig.name} 首页`}
          >
            <span aria-hidden="true" className="text-lg text-star">
              ✦
            </span>
            <span>{siteConfig.name}</span>
          </Link>

          <nav aria-label="主导航" className="hidden items-center gap-1 md:flex">
            {[...navItems, ...secondaryNavItems].map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-sm transition-colors",
                    active
                      ? "bg-star/10 font-medium text-star"
                      : "text-muted hover:bg-surface/70 hover:text-fg",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </PageContainer>
    </header>
  );
}
