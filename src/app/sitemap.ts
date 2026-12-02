import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/constants";
import { zodiacRepository } from "@/lib/data/zodiac-repository";
import { allPairKeys } from "@/lib/compatibility";

/**
 * 站点地图：
 * - 静态页 + 12 星座详情 + 78 组配对结果页
 * - 运势日期页（/horoscope/[slug]/[date]）刻意不收录，统一 canonical 到星座今日页
 */
const staticRoutes: readonly {
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly";
}[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/zodiac", priority: 0.9, changeFrequency: "monthly" },
  { path: "/horoscope", priority: 0.9, changeFrequency: "daily" },
  { path: "/match", priority: 0.8, changeFrequency: "weekly" },
  { path: "/birthday", priority: 0.8, changeFrequency: "monthly" },
  { path: "/about", priority: 0.4, changeFrequency: "monthly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${siteConfig.url}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const signs = await zodiacRepository.listSigns();
  const signEntries: MetadataRoute.Sitemap = signs.map((sign) => ({
    url: `${siteConfig.url}/zodiac/${sign.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const pairEntries: MetadataRoute.Sitemap = allPairKeys().map((key) => ({
    url: `${siteConfig.url}/match/${key}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticEntries, ...signEntries, ...pairEntries];
}
