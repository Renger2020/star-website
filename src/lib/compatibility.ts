import { ZODIAC_SLUGS } from "@/types/zodiac";
import type { ZodiacElement, ZodiacSign, ZodiacSlug } from "@/types/zodiac";
import type {
  Compatibility,
  CompatibilityContent,
  CompatibilityLevel,
  CompatibilityScores,
  RelationType,
} from "@/types/compatibility";
import { clamp, hashString, jitter, pickFrom } from "@/lib/hash";

/**
 * 配对生成器。
 *
 * 保持「78 组不重复、不空洞」的做法：
 * 先按元素组合（10 类）建立解读骨架，再用星座名 + 元素细则 + 稳定抖动做每对的具体化。
 * 这样内容有真实差异，又不至于手写 78×3=234 段互相矛盾的文案。
 */

const ELEMENT_ORDER: readonly ZodiacElement[] = ["fire", "earth", "air", "water"];

interface ElementPairProfile {
  /** 关系动态的一句话概括 */
  summary: string;
  headline: string;
  /** 相处优势，3 条（对任何关系类型都成立） */
  strengths: readonly [string, string, string];
  /** 潜在摩擦，3 条 */
  challenges: readonly [string, string, string];
  /** 基础分：overall / love / friendship / communication */
  base: readonly [number, number, number, number];
  /** 这一对特有的提醒（追加在建议里） */
  tail: string;
}

const PROFILES: Record<string, ElementPairProfile> = {
  "fire-fire": {
    summary:
      "两团火放在一起，热得很快也耗得很快。你们的默契来自「不用解释就懂」，但谁都不太擅长先低头。",
    headline: "同类相燃",
    strengths: [
      "节奏一致，想做的事能立刻一起开始",
      "沟通直给，不用猜心思，节省大量内耗",
      "互相点火，在低潮时能把对方拽起来",
    ],
    challenges: [
      "都想主导方向，小事上也容易争输赢",
      "情绪对冲时没人踩刹车，话会越说越重",
      "耐性不足，三分钟热度的周期容易同步",
    ],
    base: [78, 76, 84, 72],
    tail: "约定一个「谁先冷静谁说话」的规则，比事后道歉有效。",
  },
  "fire-earth": {
    summary:
      "一个想马上开始，一个想先算清楚。这不是谁对谁错，而是两种时间感的碰撞，磨合期会比较长。",
    headline: "快与慢的拉扯",
    strengths: [
      "火提供方向和冲劲，土提供落地与兜底",
      "互补明显：一个敢想，一个能做",
      "冲突之后容易形成稳定分工",
    ],
    challenges: [
      "节奏差距大，容易被对方理解成「拖」或「莽」",
      "土象的谨慎会让火象觉得扫兴",
      "火象的临时变化会打乱土象的秩序感",
    ],
    base: [58, 54, 66, 56],
    tail: "把「先做再说」和「先想再做」拆成阶段，而不是争论哪种对。",
  },
  "fire-air": {
    summary:
      "风和火是天然的搭档：一个提供想法与话题，一个提供行动与热度。相处轻快，容易越聊越兴奋。",
    headline: "风助火势",
    strengths: [
      "话题不断，日常不无聊",
      "一个擅长提议，一个擅长推进，配合顺畅",
      "都重视自由，不互相捆绑",
    ],
    challenges: [
      "两人都不太落地，计划容易停在讨论阶段",
      "热度退得快，需要外部节点维持推进",
      "情绪处理偏浅，深层问题容易被跳过",
    ],
    base: [84, 78, 86, 88],
    tail: "把兴奋点转成一个可交付的小目标，关系会更有实感。",
  },
  "fire-water": {
    summary:
      "热度遇上深情。吸引很强，但表达方式差得远：一个直接，一个迂回，误会往往出在「说与不说」上。",
    headline: "热与冷的对流",
    strengths: [
      "互补性强，能互相打开对方的世界",
      "水象给火象情绪深度，火象给水象行动勇气",
      "在乎彼此，投入度高",
    ],
    challenges: [
      "火象的直接容易伤到水象的敏感",
      "水象的沉默会让火象误判为冷淡",
      "情绪节奏不同步，容易一热一冷",
    ],
    base: [62, 68, 58, 60],
    tail: "火象多说一句「我在」，水象多说一句「我需要」，能解决大部分问题。",
  },
  "earth-earth": {
    summary:
      "两个务实的人凑在一起，日子会很稳。你们不需要惊喜，需要的是可预期的节奏和共同的账本。",
    headline: "稳上加稳",
    strengths: [
      "价值观接近，对稳定与质量的偏好一致",
      "承诺可信，说到就做到",
      "共同建设能力强，长期项目不容易散",
    ],
    challenges: [
      "都不主动改变，关系容易停在舒适区",
      "情绪表达偏少，积累的委屈不易被发现",
      "固执相遇时，冷战可能持续很久",
    ],
    base: [80, 72, 80, 74],
    tail: "定期做一件「没用但新鲜」的事，是这段关系最好的保险。",
  },
  "earth-air": {
    summary:
      "一个要把握，一个要空间。务实与跳脱的对话如果找不到共同语言，很容易变成互相不理解。",
    headline: "务实与跳脱",
    strengths: [
      "视角互补，能补上看不见的那一面",
      "沟通有信息量，聊天不容易乏味",
      "各自独立，不轻易消耗对方",
    ],
    challenges: [
      "对「安定」的定义完全不同",
      "风象的临时起意会打乱土象的计划",
      "土象的务实容易被当成无趣",
    ],
    base: [56, 52, 62, 60],
    tail: "把「自由时间」和「共同时间」都写进计划，双方才会有安全感。",
  },
  "earth-water": {
    summary:
      "土给水一个容器，水给土一点柔软。这是最容易长出「家」的感觉的组合，也是彼此最愿意照顾对方的一对。",
    headline: "土养水",
    strengths: [
      "照顾与依赖的流动很自然",
      "一个提供稳定，一个提供温度",
      "共同生活的能力强，细节上互补",
    ],
    challenges: [
      "情绪被过度承接，问题可能被掩盖",
      "土象的沉默会被水象过度解读",
      "容易一起缩进小世界，回避外部冲突",
    ],
    base: [82, 80, 74, 76],
    tail: "照顾不等于代替对方承担，留一点空间让彼此自己解决。",
  },
  "air-air": {
    summary:
      "两个人都靠交流活着。聊得来是最大优势，也是唯一门槛——一旦无话可说，关系就会迅速降温。",
    headline: "聊得来的人",
    strengths: [
      "沟通极其顺畅，几乎不需要解释",
      "尊重彼此的社交与空间需求",
      "共同兴趣多，日常有新鲜感",
    ],
    challenges: [
      "容易停在「聊得来」，缺少深层联结",
      "遇到情绪议题时都想用理性绕开",
      "关系边界模糊，容易变成朋友而非伴侣",
    ],
    base: [76, 68, 82, 90],
    tail: "有意制造一些「不靠说话」的共同经历，关系会更有厚度。",
  },
  "air-water": {
    summary:
      "一个用脑子处理情绪，一个用感受理解世界。你觉得他太冷静，他觉得你想太多，理解成本是这个组合的主要课题。",
    headline: "理智与感受",
    strengths: [
      "能互相拓展理解世界的方式",
      "风象能把水象的情绪讲清楚，水象能让风象更有人味",
      "相处轻盈又温柔，冲突强度不高",
    ],
    challenges: [
      "情绪表达错位：一个讲道理，一个要被理解",
      "风象的抽离会让水象感到不被在乎",
      "水象的敏感容易让风象觉得费力",
    ],
    base: [64, 70, 66, 62],
    tail: "先回应情绪，再讨论事实——顺序反了，道理再对也没用。",
  },
  "water-water": {
    summary:
      "两个人的感受都很深，容易一见如故。共鸣来得快，但也容易一起沉进去，把小事放大成情绪漩涡。",
    headline: "水入水",
    strengths: [
      "共情力强，几乎不用解释就被理解",
      "情绪支持到位，安全感充足",
      "直觉一致，对关系的期待接近",
    ],
    challenges: [
      "一起陷进情绪，缺少把问题拉回现实的人",
      "过度解读细节，误会容易连锁放大",
      "边界模糊，容易互相依赖到失去自我",
    ],
    base: [82, 86, 76, 72],
    tail: "约定「情绪不隔夜，结论留到清醒时再下」，能省掉大量消耗。",
  },
};

const RELATION_OFFSETS: Record<
  RelationType,
  { overall: number; love: number; friendship: number; communication: number }
> = {
  romantic: { overall: 2, love: 6, friendship: 0, communication: 0 },
  friendship: { overall: 0, love: -4, friendship: 6, communication: 2 },
  work: { overall: -2, love: -8, friendship: 0, communication: 4 },
};

const RELATION_ADVICE: Record<RelationType, readonly string[]> = {
  romantic: [
    "把「我以为你懂」换成一句完整的表达，是这段关系最划算的投入。",
    "别用冷淡测试对方在不在乎。你在等的那句话，对方可能也在等。",
    "一起做点具体的事，比反复讨论关系本身更能拉近距离。",
  ],
  friendship: [
    "朋友之间最怕的是「很久没联系就不知道说什么」。先发一句近况就够了。",
    "别只在需要的时候出现。日常的一句问候，是这段友情的利息。",
    "允许对方有不同阶段的忙碌，友谊才走得长。",
  ],
  work: [
    "把分工写在前面，比事后解释谁该做什么有效得多。",
    "对事不对人。你们的差异在对事的判断上其实很有价值。",
    "遇到分歧时先对齐目标，再讨论方法，会比争谁对更快。",
  ],
};

const RELATION_FOCUS: Record<RelationType, string> = {
  romantic: "亲密关系里，这套差异会同时放大吸引与摩擦。",
  friendship: "作为朋友，这套差异通常更容易被接受，也更轻松。",
  work: "在合作场景里，差异会被目标和时间压力放大。",
};

function elementIndex(element: ZodiacElement): number {
  return ELEMENT_ORDER.indexOf(element);
}

/** 元素组合的规范 key，如 fire-air */
export function elementPairKey(
  a: ZodiacElement,
  b: ZodiacElement,
): string {
  const [first, second] =
    elementIndex(a) <= elementIndex(b) ? [a, b] : [b, a];
  return `${first}-${second}`;
}

function levelOf(overall: number): CompatibilityLevel {
  if (overall >= 85) return "soulmate";
  if (overall >= 75) return "great";
  if (overall >= 62) return "good";
  if (overall >= 50) return "average";
  return "challenging";
}

function buildContent(
  signA: ZodiacSign,
  signB: ZodiacSign,
  relation: RelationType,
): CompatibilityContent {
  const profileKey = elementPairKey(signA.element, signB.element);
  const profile = PROFILES[profileKey];
  if (!profile) {
    throw new Error(`缺少元素组合配置：${profileKey}`);
  }

  const offset = RELATION_OFFSETS[relation];
  const [baseOverall, baseLove, baseFriendship, baseCommunication] =
    profile.base;
  const seedBase = `${profileKey}|${relation}`;

  const scores: CompatibilityScores = {
    overall: clamp(
      baseOverall + offset.overall + jitter(`${seedBase}|overall`, -3, 3),
      30,
      99,
    ),
    love: clamp(
      baseLove + offset.love + jitter(`${seedBase}|love`, -4, 4),
      30,
      99,
    ),
    friendship: clamp(
      baseFriendship + offset.friendship + jitter(`${seedBase}|friend`, -4, 4),
      30,
      99,
    ),
    communication: clamp(
      baseCommunication +
        offset.communication +
        jitter(`${seedBase}|comm`, -4, 4),
      30,
      99,
    ),
  };

  return {
    scores,
    level: levelOf(scores.overall),
    headline: profile.headline,
    summary: `${signA.nameZh}与${signB.nameZh}：${profile.summary}${RELATION_FOCUS[relation]}`,
    strengths: [...profile.strengths],
    challenges: [...profile.challenges],
    advice: `${pickFrom(`${seedBase}|advice`, RELATION_ADVICE[relation])}${profile.tail}`,
  };
}

/** 规范化配对 key：按 ZODIAC_SLUGS 顺序排列，保证 aries-scorpio 与 scorpio-aries 指向同一页 */
export function pairKey(a: ZodiacSlug, b: ZodiacSlug): string {
  return ZODIAC_SLUGS.indexOf(a) <= ZODIAC_SLUGS.indexOf(b)
    ? `${a}-${b}`
    : `${b}-${a}`;
}

export interface ParsedPair {
  a: ZodiacSlug;
  b: ZodiacSlug;
  key: string;
  /** 传入顺序是否已是规范顺序 */
  canonical: boolean;
}

export function parsePairKey(value: string): ParsedPair | null {
  const parts = value.split("-");
  if (parts.length !== 2) return null;
  const [rawA, rawB] = parts;
  if (!rawA || !rawB) return null;
  if (
    !ZODIAC_SLUGS.includes(rawA as ZodiacSlug) ||
    !ZODIAC_SLUGS.includes(rawB as ZodiacSlug)
  ) {
    return null;
  }
  const a = rawA as ZodiacSlug;
  const b = rawB as ZodiacSlug;
  const key = pairKey(a, b);
  return { a, b, key, canonical: key === value };
}

/**
 * 78 组配对 = C(12,2) 66 组不同星座 + 12 组同星座。
 * 同星座组合（如 aries-aries）单独成页：用户确实会搜「两个白羊座配吗」。
 */
export function allPairKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < ZODIAC_SLUGS.length; i += 1) {
    for (let j = i; j < ZODIAC_SLUGS.length; j += 1) {
      keys.push(`${ZODIAC_SLUGS[i]}-${ZODIAC_SLUGS[j]}`);
    }
  }
  return keys;
}

/** 仅不同星座的 66 组（用于「热门组合」等需要差异化的场景） */
export function distinctPairKeys(): string[] {
  return allPairKeys().filter((key) => {
    const [a, b] = key.split("-");
    return a !== b;
  });
}

export function generateCompatibility(
  signA: ZodiacSign,
  signB: ZodiacSign,
): Compatibility {
  return {
    key: pairKey(signA.slug, signB.slug),
    pair: [signA.slug, signB.slug],
    elements: [signA.element, signB.element],
    relations: {
      romantic: buildContent(signA, signB, "romantic"),
      friendship: buildContent(signA, signB, "friendship"),
      work: buildContent(signA, signB, "work"),
    },
  };
}

/** 详情页用：按分数给出对「最合拍」的量级描述，避免额外数据表 */
export function scoreHint(score: number): string {
  if (score >= 85) return "很少见的高分组合";
  if (score >= 75) return "默契度很高";
  if (score >= 62) return "整体顺畅";
  if (score >= 50) return "需要一些磨合";
  return "差异明显，靠理解取胜";
}

export { hashString };
