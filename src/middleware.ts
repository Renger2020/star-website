import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ZODIAC_SLUGS } from "@/types/zodiac";
import { isWithinDateWindow } from "@/lib/date";

/**
 * 路由级校验。
 *
 * 为什么放在 middleware：这两类 URL 是"参数可任意拼"的，需要在渲染前给出
 * 正确的 HTTP 语义。渲染阶段抛 redirect 会在流式响应中退化成 200（软重定向/软 404），
 * 对爬虫与缓存都不友好；middleware 在发响应头之前就能返回 308。
 *
 * 规则：
 * - /match/[pair]：非法 → /match；非规范顺序 → 308 到规范地址（避免重复内容）
 * - /horoscope/[slug] 非法 → /horoscope 列表
 * - /horoscope/[slug]/[date]：日期非法或超出 ±7 天窗口 → 308 回该星座今日页
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isSlug(value: string): boolean {
  return (ZODIAC_SLUGS as readonly string[]).includes(value);
}

const redirect = (request: NextRequest, path: string) =>
  NextResponse.redirect(new URL(path, request.url), 308);

export function middleware(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);
  const [root, second, third] = segments;

  if (root === "match" && segments.length === 2 && second) {
    const [rawA, rawB] = second.split("-");
    if (!rawA || !rawB || !isSlug(rawA) || !isSlug(rawB)) {
      return redirect(request, "/match");
    }
    const indexA = ZODIAC_SLUGS.indexOf(rawA as (typeof ZODIAC_SLUGS)[number]);
    const indexB = ZODIAC_SLUGS.indexOf(rawB as (typeof ZODIAC_SLUGS)[number]);
    if (indexA > indexB) {
      return redirect(request, `/match/${rawB}-${rawA}`);
    }
    return NextResponse.next();
  }

  if (root === "horoscope" && segments.length === 3 && second && third) {
    if (!isSlug(second)) return redirect(request, "/horoscope");
    if (third === "week") return NextResponse.next();
    if (!ISO_DATE.test(third) || !isWithinDateWindow(third)) {
      return redirect(request, `/horoscope/${second}`);
    }
  }

  // 未知星座 slug：直接回列表页，避免落到 404 分支时抛 NoFallbackError 污染日志
  if (root === "zodiac" && segments.length === 2 && second && !isSlug(second)) {
    return redirect(request, "/zodiac");
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/match/:path*", "/horoscope/:path*", "/zodiac/:path*"],
};
