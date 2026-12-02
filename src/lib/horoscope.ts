import type { ZodiacSign, ZodiacSlug } from "@/types/zodiac";
import type {
  Horoscope,
  HoroscopeScores,
  HoroscopeScope,
  SectionKey,
} from "@/types/horoscope";
import { SECTION_KEYS } from "@/types/horoscope";
import { clamp, hashString, pickFrom } from "@/lib/hash";
import { addDaysIso, weekRangeOf } from "@/lib/date";

/**
 * 运势生成器（确定性）。
 *
 * 规则：score = 44 + hash(slug|date|维度) % 56 → 44–99。
 * 同一 (星座, 日期, 维度) 永远得到同一分数，因此 SSR 与客户端一致、可缓存、可分享复现。
 * 文案从维度专属语料池里按同一 seed 取，保证每天不重复。
 */

const DIRECTIONS = [
  "东",
  "东南",
  "南",
  "西南",
  "西",
  "西北",
  "北",
  "东北",
] as const;

const TIME_SLOTS = [
  "07:00–09:00",
  "09:00–11:00",
  "11:00–13:00",
  "13:00–15:00",
  "15:00–17:00",
  "17:00–19:00",
  "19:00–21:00",
  "21:00–23:00",
] as const;

const DAY_KEYWORDS = [
  "先想清楚再回复",
  "把一件小事做完",
  "主动开口",
  "留一段空白时间",
  "别急着下结论",
  "把话说短一点",
  "先照顾自己",
  "把注意力收回来",
] as const;

const TEXT_POOLS: Record<SectionKey, readonly string[]> = {
  love: [
    "适合把真实想法说清楚，对方比你以为的更愿意听。不必把话说得很漂亮，具体一点反而更有效。",
    "今天容易被细节打动，也容易因为细节失望。先分清「他确实没做到」和「你希望他做」，会轻松很多。",
    "关系里的小默契正在累积。一句主动的问候、一个记得住的小事，比精心准备的表达更有分量。",
    "如果心里有疙瘩，今天适合摊开讲。避开指责式开头，先说自己的感受，对方的防备会低很多。",
    "别用试探确认心意。你越想验证，越容易把本来清楚的答案弄模糊。想知道的，直接问。",
    "今天适合一起做点具体的事：吃饭、散步、看一部片子。并肩比面对面更容易让话流出来。",
  ],
  career: [
    "推进比完美更重要。今天先把能交付的部分交出去，反馈会帮你找到下一步，而不是靠想象。",
    "适合处理需要专注的活儿：把通知关掉，给自己一段不被打断的时间，效率会比平时高很多。",
    "沟通是今天的关键。同一个意思换一种说法，阻力会小一半——尤其对上级和跨部门同事。",
    "别急着接新任务。先把手头这件事收干净，你的可信度会因此上一个台阶。",
    "有人会在细节上帮到你。主动问一句「你怎么看」，比独自琢磨更省时间。",
    "注意别把情绪带进工作。今天的不顺多半来自节奏被打断，而不是能力问题。",
  ],
  wealth: [
    "适合复盘而不是新增支出。看一眼这个月的固定开销，通常能找出一个可以省下来的项。",
    "小额支出容易失控。今天给自己定一个上限，反而会花得更踏实。",
    "不适合冲动型决策。想买的东西先放 24 小时，明天还想要再考虑。",
    "有进账或者被认可的机会，但需要你主动提一句自己的贡献，别等别人替你记功。",
    "今天适合把钱花在能长期使用的东西上：工具、健康、学习，而不是即时快感。",
    "朋友之间的金钱往来要写清楚。今天张不开口的事，往往会变成以后的疙瘩。",
  ],
  health: [
    "睡眠质量比睡眠时长更关键。今天早点放下手机，比多睡两小时有效。",
    "身体在提醒你放慢一点。肩膀、眼睛、腰背的紧绷，都是需要中断一下的信号。",
    "适合有氧而不是高强度。走出门二十分钟，情绪的钝感会明显下降。",
    "注意饮食规律。今天容易因为忙而跳过一餐，然后用零食补回来。",
    "水分和呼吸都值得注意。感到烦躁时先深呼吸三次，再处理手上的事。",
    "今天适合早收工。把「还可以再做一点」的念头压下去，是更聪明的选择。",
  ],
};

/**
 * 元素收尾句：和分数档位的总述拼在一起，
 * 让同一天 12 个星座的总述不会大面积重复（总述 4/档 × 元素 4 条）。
 */
const ELEMENT_TAIL: Record<string, readonly string[]> = {
  fire: [
    "把冲劲放在最想推进的那件事上，别分散。",
    "今天适合先做再修正，想太久反而会拖。",
    "注意语气，你的直接容易被听成不耐烦。",
    "能量偏高，记得给自己留一点收尾的力气。",
  ],
  earth: [
    "按自己的节奏走，不必被别人的进度带跑。",
    "适合处理需要耐心的事，今天的你沉得住。",
    "别把标准调得太高，完成比完美更重要。",
    "留意身体给出的疲劳信号，该停就停。",
  ],
  air: [
    "想法很多，挑一个真的去做才算数。",
    "沟通运不错，适合把没说完的话讲清楚。",
    "信息过载时先关掉通知，注意力才回得来。",
    "别用分析代替感受，有些事想不明白是正常的。",
  ],
  water: [
    "情绪起伏正常，先照顾自己再回应别人。",
    "直觉今天比较准，但别拿它当唯一依据。",
    "边界感值得留意，别把别人的情绪都接过来。",
    "给自己留一段安静时间，恢复得会更快。",
  ],
};

const WEEK_ELEMENT_TAIL: Record<string, readonly string[]> = {
  fire: ["本周别同时开三个新战场，选一个打赢。"],
  earth: ["本周的重点是守住节奏，不被临时任务打乱。"],
  air: ["本周适合把想法落地成一个具体交付。"],
  water: ["本周注意情绪消耗，别把休息当成奖励，而是必需。"],
};

const SUMMARY_BY_BAND = {
  high: [
    "整体状态在线，适合把重要的事往前推一步。今天你的判断力和执行力配合得不错。",
    "顺风的一天。想做的事可以大胆开始，遇到的小阻力基本靠沟通就能解决。",
    "节奏站在你这边。把最要紧的那件事排在上午，成功感会延续一整天。",
    "能量充足的一天。可以同时处理两件事，但记得留一点余量给自己。",
  ],
  mid: [
    "平稳的一天，没有大起大落。适合按部就班推进，不必强求突破。",
    "整体平顺，细节上要多留意。今天做好常规动作，就已经赢过大半。",
    "状态中等偏稳。把注意力放在一件具体的事上，比铺开五件事更划算。",
    "节奏正常。今天适合整理、复盘和补漏，而不是开新的战场。",
  ],
  low: [
    "今天容易觉得累，别硬撑。把预期调低一点，先完成最基本的几件事。",
    "状态有点钝，重要决定可以推到明天。今天更适合做整理性的工作。",
    "小摩擦偏多的一天。少说一句、多听一句，能避开大部分不必要的消耗。",
    "能量偏低。今天适合放过自己，把休息也算进计划里。",
  ],
};

const WEEKLY_POOLS: Record<SectionKey, readonly string[]> = {
  love: [
    "这一周关系里的重点是「把话说完」。不必一次聊透，但要停止用沉默代替表达。",
    "本周容易出现期待落差。提前讲清楚你能给什么、需要什么，比事后解释有效。",
    "适合一起安排一件小事：一顿饭、一次出门。共同经历会自然修复一些隔阂。",
  ],
  career: [
    "本周适合把长期项目推进一个阶段，而不是四处救火。选定一件优先做。",
    "会有需要协调的场合。你的表达优势在本周格外明显，别浪费。",
    "进度可能被外部因素打断。留出缓冲时间，你的心态会稳很多。",
  ],
  wealth: [
    "本周适合做预算而不是做决定。把固定支出列一遍，比寻找新机会更有用。",
    "会有一笔计划外的支出。提前留出弹性，就不会被动。",
    "收入端的进展需要你主动争取。本周说出口，成功率比想象中高。",
  ],
  health: [
    "本周身体的反馈很直接：熬夜、久坐、乱吃，第二天就会显形。选一项改掉。",
    "适合建立一个小习惯，而不是制定大计划。坚持七天，比一次练两小时有用。",
    "情绪消耗大于体力消耗。给自己安排一段完全不回应任何人的时间。",
  ],
};

const WEEKLY_SUMMARY = [
  "这一周的主题是「稳中求进」。不必追求爆发，把该做的事按顺序推进即可。",
  "本周节奏前松后紧，重要的事尽量安排在前半段，后半段留来处理变化。",
  "这一周适合收尾而不是开新局。把手上未完成的事清干净，会带来明显的轻松感。",
] as const;

const OTHER_SIGNS: readonly ZodiacSlug[] = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
];

function scoreOf(slug: string, date: string, dimension: string): number {
  return 44 + (hashString(`${slug}|${date}|${dimension}`) % 56);
}

function bandOf(overall: number): "high" | "mid" | "low" {
  if (overall >= 78) return "high";
  if (overall >= 58) return "mid";
  return "low";
}

function otherSign(seed: string, exclude: ZodiacSlug, ...also: ZodiacSlug[]): ZodiacSlug {
  const blocked = new Set<ZodiacSlug>([exclude, ...also]);
  const candidates = OTHER_SIGNS.filter((slug) => !blocked.has(slug));
  if (candidates.length === 0) {
    throw new Error("otherSign: 没有可选星座");
  }
  return pickFrom(seed, candidates);
}

function buildScores(slug: string, date: string): HoroscopeScores {
  const love = scoreOf(slug, date, "love");
  const career = scoreOf(slug, date, "career");
  const wealth = scoreOf(slug, date, "wealth");
  const health = scoreOf(slug, date, "health");
  const average = (love + career + wealth + health) / 4;
  const overall = clamp(
    Math.round(average + (hashString(`${slug}|${date}|overall`) % 7) - 3),
    35,
    99,
  );
  return { overall, love, career, wealth, health };
}

function buildSections(
  slug: string,
  seedDate: string,
  pools: Record<SectionKey, readonly string[]>,
): Record<SectionKey, string> {
  function textFor(key: SectionKey): string {
    return pickFrom(`${slug}|${seedDate}|${key}|text`, pools[key]);
  }
  return {
    love: textFor("love"),
    career: textFor("career"),
    wealth: textFor("wealth"),
    health: textFor("health"),
  };
}

/** 每日运势 */
export function generateDailyHoroscope(sign: ZodiacSign, date: string): Horoscope {
  const scores = buildScores(sign.slug, date);
  const band = bandOf(scores.overall);
  const compatibleSign = otherSign(`${sign.slug}|${date}|compatible`, sign.slug);

  return {
    slug: sign.slug,
    scope: "daily" as HoroscopeScope,
    date,
    scores,
    summary: `${pickFrom(`${sign.slug}|${date}|summary`, SUMMARY_BY_BAND[band])}${pickFrom(`${sign.slug}|${date}|tail`, ELEMENT_TAIL[sign.element] ?? [])}`,
    sections: buildSections(sign.slug, date, TEXT_POOLS),
    lucky: {
      color: sign.luckyColor,
      number: 1 + (hashString(`${sign.slug}|${date}|lucky-number`) % 9),
      direction: pickFrom(`${sign.slug}|${date}|direction`, DIRECTIONS),
      timeSlot: pickFrom(`${sign.slug}|${date}|time`, TIME_SLOTS),
    },
    compatibleSign,
    avoidSign: otherSign(`${sign.slug}|${date}|avoid`, sign.slug, compatibleSign),
    keywords: [
      pickFrom(`${sign.slug}|${date}|keyword`, DAY_KEYWORDS),
      ...sign.keywords.slice(0, 2),
    ],
    source: "generated",
    updatedAt: `${date}T00:00:00.000Z`,
  };
}

/** 每周运势：7 天分数取均值，文案来自周语料池 */
export function generateWeeklyHoroscope(
  sign: ZodiacSign,
  anyDateInWeek: string,
): Horoscope {
  const period = weekRangeOf(anyDateInWeek);
  const days = Array.from({ length: 7 }, (_, index) =>
    addDaysIso(period.start, index),
  );
  const daily = days.map((date) => buildScores(sign.slug, date));

  function averageOf(key: keyof HoroscopeScores): number {
    const total = daily.reduce((sum, item) => sum + item[key], 0);
    return Math.round(total / daily.length);
  }

  const scores: HoroscopeScores = {
    overall: averageOf("overall"),
    love: averageOf("love"),
    career: averageOf("career"),
    wealth: averageOf("wealth"),
    health: averageOf("health"),
  };
  const compatibleSign = otherSign(
    `${sign.slug}|${period.start}|week-compatible`,
    sign.slug,
  );

  return {
    slug: sign.slug,
    scope: "weekly",
    date: period.start,
    period,
    scores,
    summary: `${pickFrom(
      `${sign.slug}|${period.start}|weekly-summary`,
      WEEKLY_SUMMARY,
    )}${pickFrom(
      `${sign.slug}|${period.start}|weekly-tail`,
      WEEK_ELEMENT_TAIL[sign.element] ?? [],
    )}`,
    sections: buildSections(sign.slug, period.start, WEEKLY_POOLS),
    lucky: {
      color: sign.luckyColor,
      number: 1 + (hashString(`${sign.slug}|${period.start}|week-number`) % 9),
      direction: pickFrom(`${sign.slug}|${period.start}|week-direction`, DIRECTIONS),
      timeSlot: pickFrom(`${sign.slug}|${period.start}|week-time`, TIME_SLOTS),
    },
    compatibleSign,
    avoidSign: otherSign(
      `${sign.slug}|${period.start}|week-avoid`,
      sign.slug,
      compatibleSign,
    ),
    keywords: [
      pickFrom(`${sign.slug}|${period.start}|week-keyword`, DAY_KEYWORDS),
      ...sign.keywords.slice(0, 2),
    ],
    source: "generated",
    updatedAt: `${period.start}T00:00:00.000Z`,
  };
}

/** 排序用：分数高者在前，同分按星座顺序稳定排列 */
export function compareHoroscopes(a: Horoscope, b: Horoscope): number {
  if (b.scores.overall !== a.scores.overall) {
    return b.scores.overall - a.scores.overall;
  }
  return OTHER_SIGNS.indexOf(a.slug) - OTHER_SIGNS.indexOf(b.slug);
}

export { SECTION_KEYS };
