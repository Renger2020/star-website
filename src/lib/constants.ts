/**
 * 站点级常量：品牌、导航、免责声明。
 * 品牌名在此处为唯一来源，改名只需改这里（并重跑 `pnpm og` 重新生成分享图）。
 */

export const siteConfig = {
  name: "星海邮局",
  shortName: "星海",
  tagline: "30 秒看懂今天的自己",
  description:
    "星海邮局是一个面向中文用户的轻量星座内容站：12 星座性格解析、每日运势、星座配对与生日查星座，全部免费、无需注册。内容仅供娱乐参考。",
  /** 部署域名可通过 NEXT_PUBLIC_SITE_URL 覆盖（Vercel 环境变量） */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://xinghai-youju.vercel.app",
  locale: "zh-CN",
  keywords: [
    "星座",
    "星座运势",
    "今日运势",
    "星座配对",
    "生日查星座",
    "12 星座性格",
    "星海邮局",
  ],
} as const;

export interface NavItem {
  href: string;
  label: string;
  /** 移动端底部导航的短标签 */
  shortLabel: string;
  description: string;
}

export const navItems: readonly NavItem[] = [
  {
    href: "/",
    label: "首页",
    shortLabel: "首页",
    description: "今日运势概览与快捷入口",
  },
  {
    href: "/zodiac",
    label: "星座",
    shortLabel: "星座",
    description: "12 星座性格、爱情与事业解读",
  },
  {
    href: "/horoscope",
    label: "运势",
    shortLabel: "运势",
    description: "每日运势指数与幸运提示",
  },
  {
    href: "/match",
    label: "配对",
    shortLabel: "配对",
    description: "两个星座的匹配分数与相处建议",
  },
] as const;

/** 仅在页脚/首页出现的次级入口 */
export const secondaryNavItems: readonly NavItem[] = [
  {
    href: "/birthday",
    label: "生日查星座",
    shortLabel: "生日",
    description: "输入生日，立即查看你的星座",
  },
  {
    href: "/about",
    label: "关于与免责声明",
    shortLabel: "关于",
    description: "数据说明、内容边界与隐私说明",
  },
] as const;

export const DISCLAIMER_SHORT = "内容仅供娱乐参考，不构成任何决策依据。";

export const DISCLAIMER_LONG =
  "本站所有星座性格解析、运势指数与配对解读均为娱乐性质的内容创作，不构成对个人命运、健康、财务、婚姻或职业选择的预测与建议。请勿据此做出重大决定。";

/** 内容边界：明确不做的承诺，写进 /about */
export const CONTENT_BOUNDARIES: readonly string[] = [
  "不提供命理诊断、风水、择日等衍生服务",
  "不销售任何转运、开运、改运类商品",
  "不提供真人占星师咨询，也不撮合相关交易",
  "不使用、不冒充任何占星机构、协会或权威认证的名义",
  "不对运势结果承诺准确性，娱乐参考即止",
] as const;
