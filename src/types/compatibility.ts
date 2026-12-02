import type { ZodiacElement, ZodiacSlug } from "@/types/zodiac";

export type RelationType = "romantic" | "friendship" | "work";

export const RELATION_TYPES: readonly RelationType[] = [
  "romantic",
  "friendship",
  "work",
];

export const RELATION_LABELS: Record<RelationType, string> = {
  romantic: "情侣",
  friendship: "朋友",
  work: "同事",
};

export type CompatibilityLevel =
  | "soulmate"
  | "great"
  | "good"
  | "average"
  | "challenging";

export const LEVEL_LABELS: Record<CompatibilityLevel, string> = {
  soulmate: "高度契合",
  great: "相当合拍",
  good: "相处顺畅",
  average: "需要磨合",
  challenging: "差异较大",
};

export interface CompatibilityScores {
  /** 0–100 */
  overall: number;
  love: number;
  friendship: number;
  communication: number;
}

export interface CompatibilityContent {
  scores: CompatibilityScores;
  level: CompatibilityLevel;
  headline: string;
  summary: string;
  strengths: string[];
  challenges: string[];
  advice: string;
}

export interface Compatibility {
  /** 规范化后的 key：字典序 signA-signB，如 aries-scorpio */
  key: string;
  pair: [ZodiacSlug, ZodiacSlug];
  elements: [ZodiacElement, ZodiacElement];
  relations: Record<RelationType, CompatibilityContent>;
}
