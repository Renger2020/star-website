# 星海邮局 · 星座内容站

> 每一份运势，都是一封寄给今天的信。

面向中文用户的轻量星座站：**12 星座性格解析、每日/每周运势、星座配对、生日查星座**。
深色宇宙风为默认主题，可切换浅色；移动端优先，纯静态渲染，无追踪脚本。

- 无需注册，所有核心功能可用
- 不收集个人信息，生日查询在浏览器本地完成
- 全部内容为娱乐性质创作，页脚与内页常驻免责声明

![首页（深色）](docs/screenshots/home-dark.png)

| 首页（浅色主题） | 星座配对结果 |
|---|---|
| ![首页浅色](docs/screenshots/home-light.png) | ![配对结果](docs/screenshots/match-desktop.png) |

| 运势详情（移动端） |
|---|
| ![移动端运势](docs/screenshots/horoscope-mobile.png) |

---

## 技术栈

| 层 | 选型 | 说明 |
|---|---|---|
| 框架 | Next.js 15（App Router）+ React 19 | SSG/ISR + Metadata API，SEO 友好 |
| 语言 | TypeScript（strict + `noUncheckedIndexedAccess`） | 全量类型覆盖 |
| 样式 | Tailwind CSS v4（`@theme inline` + CSS 变量） | 双主题只换 token，不改组件 |
| 主题 | next-themes（`data-theme` 属性） | 默认深色，不跟随系统，记住选择 |
| 数据 | 本地 JSON + 确定性生成器 | 通过 `Repository` 接口预留 API 替换 |
| 校验 | zod | 构建期校验 12 星座数据，写错即构建失败 |
| 测试 | Vitest（85）+ Playwright（34，含 axe-core） | 单测覆盖领域逻辑，E2E 覆盖交互与无障碍 |
| 部署 | Vercel（`vercel.json` 已配） | 也可 `next start` 自托管 |

首屏 JS：首页 106KB / 列表页 118KB（gzip 后更小）；无外部字体、无图片依赖、无第三方请求。

---

## 快速开始

```bash
# 需要 Node.js >= 20 与 pnpm
pnpm install
pnpm dev            # http://localhost:3000
```

生产构建与本地预览：

```bash
pnpm build
pnpm start          # http://localhost:3000
```

可选环境变量（`.env.example`）：

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com   # 影响 canonical / sitemap / JSON-LD
```

---

## 脚本

| 命令 | 作用 |
|---|---|
| `pnpm dev` | 开发服务器 |
| `pnpm build` | 生产构建（113 个页面：12 星座 + 78 配对 + 运势 + 静态页） |
| `pnpm start` | 运行构建产物 |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint（`next/core-web-vitals` + TS 规则） |
| `pnpm test` | Vitest 单测（日期/运势/配对） |
| `pnpm test:e2e` | Playwright E2E + axe 无障碍扫描（自动起 `next start -p 3210`，需本机 Edge） |
| `pnpm verify` | typecheck + lint + test |
| `pnpm og` | 重新生成社交分享图（需 Python + Pillow + 系统中文字体） |

---

## 目录结构

```
src/
├── app/                       路由（App Router）
│   ├── page.tsx               首页
│   ├── zodiac/                列表 + [slug] 12 个 SSG 详情
│   ├── horoscope/             总览 + [slug] 今日 + [slug]/[date] 指定日期/本周
│   ├── match/                 选择器 + [pair] 78 组结果
│   ├── birthday/              生日查星座（客户端计算）
│   ├── about/                 关于与免责声明
│   ├── layout.tsx             全局 metadata / 主题 / 星空背景 / JSON-LD
│   ├── sitemap.ts robots.ts   站点地图与爬虫规则
│   ├── globals.css            设计 token + 星空 + 动效
│   ├── error.tsx global-error.tsx not-found.tsx loading.tsx
├── components/
│   ├── layout/                Header / MobileNav / Footer / ThemeToggle / StarField
│   ├── ui/                    Button / Card / Badge / Skeleton / EmptyState / ErrorState / ScoreBar / SectionTitle
│   ├── zodiac/                SignSymbol / SignCard / SignGrid / ZodiacExplorer
│   ├── horoscope/             HoroscopeCard / ScorePanel / DateTabs / LuckyPanel / HoroscopeView
│   ├── match/                 SignPicker / MatchGauge / RelationTabs
│   ├── birthday/              BirthdayForm
│   └── seo/                   JsonLd
├── lib/
│   ├── data/                  Repository（星座 / 运势 / 配对）
│   ├── horoscope.ts           运势生成器（确定性）
│   ├── compatibility.ts       配对生成器（元素组合骨架）
│   ├── zodiac-dates.ts        生日 → 星座（客户端轻量表）
│   ├── date.ts                东八区日期工具、±7 天窗口、自然周
│   ├── hash.ts                FNV-1a 确定性伪随机
│   ├── seo.ts json-ld.ts      metadata 与结构化数据构造
│   └── schemas.ts             zod 数据校验
├── data/signs.json            12 星座内容（唯一数据源）
├── types/                     ZodiacSign / Horoscope / Compatibility
├── providers/                 ThemeProvider
└── middleware.ts              非法 URL 的 308 兜底
tests/e2e/                     routes / match / features / a11y
scripts/generate-og.py         分享图生成
public/og/                     预生成的 OG 图片（default / match / zodiac×12）
```

---

## 内容与算法口径

### 星座日期

3/21 白羊起、4/20 金牛起、5/21 双子起、6/22 巨蟹起、7/23 狮子起、8/23 处女起、
9/23 天秤起、10/24 天蝎起、11/23 射手起、12/22 摩羯起、1/20 水瓶起、2/19 双鱼起。
交界日严格闭合（**3/20 属双鱼、3/21 属白羊**），`/about` 中已说明流派差异。

改数据只需改 `src/data/signs.json`；客户端用到的紧凑日期表在 `src/lib/zodiac-dates.ts`，
两者一致性由单测 `zodiac-dates.test.ts` 锁死。

### 运势（确定性）

```
score(sign, date, dimension) = 44 + hash(sign|date|dimension) % 56   → 44–99
综合分 = 四维平均 + 少量稳定抖动（35–99）
```

同一（星座, 日期, 维度）永远同分 → SSR/客户端一致、可缓存、分享链接可复现。
总述 = 分数档位文案 + 元素收尾句（避免 12 星座文案撞车）。每周运势 = 7 天日均。
**全部为生成内容，`source` 字段标记为 `generated`；`/about` 与页面底部均有说明。**

### 配对（78 组）

先按元素组合（10 类）建立解读骨架，再叠加关系视角偏移（情侣/朋友/同事）与稳定抖动。
78 = 66 组不同星座 + 12 组同星座；非规范顺序（`scorpio-aries`）由 middleware 308 到规范地址。

### 生日查星座

纯客户端计算，接受 1 月 1 日 – 12 月 31 日（2 月按 29 天），交界日给出提示；
不请求服务器，生日不入库。

---

## 设计系统

- 深色（默认）：`--bg #0B0A1F`、`--star #E8C87E`、`--accent #6E8BFF`
- 浅色：`--bg #FBF7F0`、`--star #B45A2E`、`--accent #6C5CA8`
- 组件只消费 token（`bg-surface`、`text-muted`、`border-line`…），浅色不需要单独适配
- 字体全部用系统栈（零外链、零授权风险）
- 动效仅限：卡片淡入、分数条宽度过渡、配对分数环 700ms 描边；`prefers-reduced-motion` 下全部关闭

---

## SEO 与分享

| 项 | 实现 |
|---|---|
| 每页 metadata | `generateMetadata` 派生标题/描述，标题模板 `%s · 星海邮局` |
| canonical | 星座/运势/配对均指向规范地址；日期页 canonical 到该星座今日页 |
| 索引策略 | 日期页 `noindex, follow`；sitemap 收录 96 条（静态 + 12 星座 + 78 配对） |
| 结构化数据 | 全局 `WebSite`；星座详情/列表/运势/配对页输出 `BreadcrumbList` + `WebPage` |
| 分享图 | `public/og/*.png` 预生成（1200×630），`vercel.json` 设置一年 immutable 缓存 |
| robots | 允许抓取，声明 sitemap 与 host |

分享图需要改文案时：编辑 `scripts/generate-og.py` 后运行 `pnpm og`，再提交 `public/og/`。

---

## 无障碍

- 语义化结构：`header/nav/main/section/article/footer`，每页唯一 `h1`，标题不跳级
- 键盘：跳过链接、「配对」选择器用原生 `select`、关系视角 tab 支持左右方向键
- 读屏器：分数条 `role="meter"` + `aria-valuenow`；筛选结果与生日查询结果 `aria-live`
- 对比度：两套主题均通过 WCAG AA（E2E 中 axe 扫描 9 个页面）
- 动效：`prefers-reduced-motion: reduce` 全局降级
- 图标：装饰性图形 `aria-hidden`，功能按钮均有文字或 `aria-label`（且包含可见文字）

---

## 测试

```bash
pnpm test        # 85 个单测：日期边界、运势确定性、配对对称性、key 规范化
pnpm test:e2e    # 34 个 E2E：9 个页面可达性、配对流程、生日查询、日期切换、axe 扫描
```

E2E 使用本机已安装的 Edge（`channel: "msedge"`），无需额外下载浏览器；
`webServer` 会自动启动 `next start -p 3210`。

---

## 部署到 Vercel

> 日常提交、推送、网络问题排查（含 GitHub DNS 污染的判断方法）见 [部署与协作手册](docs/部署与协作手册.md)。

1. 推送到 Git 仓库并在 Vercel 导入项目；
2. 环境变量设置 `NEXT_PUBLIC_SITE_URL` 为正式域名；
3. 构建命令 `pnpm build`（`vercel.json` 已声明），安装命令 `pnpm install`；
4. 部署后访问 `/sitemap.xml`、`/robots.txt`、任意 `/zodiac/aries` 验证；
5. 把 `sitemap.xml` 提交到搜索引擎后台。

> OG 图片已随仓库提交，Vercel 构建不需要 Python。

---

## 已知边界（刻意不做）

| 不做 | 原因 |
|---|---|
| 真实星历（上升/月亮/本命盘） | 需要出生时间与地点 + 星历库授权，当前口径只做太阳星座 |
| CMS / 数据库 / 账号 / 支付 | 本期为静态内容站，数据层已留 `Repository` 接口 |
| 推送订阅 | 国内 Web Push 支持差，先验证内容价值 |
| 社区 / 评论 / 真人咨询 | 审核与合规成本高，且与"轻量"定位冲突 |
| 开运商品 / 转运内容 | 不销售任何相关商品，也不做此类宣传 |

---

## 免责声明

本站所有星座性格解析、运势指数与配对解读均为**娱乐性质的内容创作**，不构成对个人命运、
健康、财务、婚姻或职业选择的预测与建议，请勿据此做出重大决定。
本站不提供命理诊断、不销售开运商品、不撮合真人咨询，也不使用任何机构或权威认证的名义。

内容边界与隐私说明见站内 `/about` 页面。
