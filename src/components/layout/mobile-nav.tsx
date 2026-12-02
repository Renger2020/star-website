"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/lib/constants";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** 图标用 Unicode 符号，末尾附 U+FE0E 强制文本呈现，避免被渲染成彩色 emoji */
const ICONS: Record<string, string> = {
  "/": "✦",
  "/zodiac": "♈\uFE0E",
  "/horoscope": "☾\uFE0E",
  "/match": "♡\uFE0E",
};

/**
 * 移动端底部导航（< md 显示）。
 * 固定定位 + 安全区内边距，body 已预留等高 padding 避免遮挡内容。
 */
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="主导航"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-2">
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-0.5 text-xs transition-colors",
                  active ? "text-star" : "text-muted",
                )}
              >
                <span
                  aria-hidden="true"
                  style={{ fontVariantEmoji: "text" }}
                  className="text-base leading-none"
                >
                  {ICONS[item.href] ?? "✦"}
                </span>
                <span className={active ? "font-medium" : undefined}>
                  {item.shortLabel}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
