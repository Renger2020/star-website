"use client";

import { useMemo, useRef, useState } from "react";
import { MatchGauge } from "@/components/match/match-gauge";
import { ScoreBar } from "@/components/ui/score-bar";
import {
  LEVEL_LABELS,
  RELATION_LABELS,
  RELATION_TYPES,
} from "@/types/compatibility";
import type { CompatibilityContent, RelationType } from "@/types/compatibility";
import { cn } from "@/lib/utils";

export interface RelationTabsProps {
  relations: Record<RelationType, CompatibilityContent>;
  nameA: string;
  nameB: string;
}

const SCORE_ROWS = ["overall", "love", "friendship", "communication"] as const;

const SCORE_LABELS: Record<(typeof SCORE_ROWS)[number], string> = {
  overall: "综合匹配",
  love: "情感浓度",
  friendship: "友情感",
  communication: "沟通顺畅度",
};

/**
 * 关系视角切换（情侣/朋友/同事）。
 * 用 tablist + tabpanel 语义，支持左右方向键切换。
 */
export function RelationTabs({ relations, nameA, nameB }: RelationTabsProps) {
  const [active, setActive] = useState<RelationType>("romantic");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const current = relations[active];
  const label = useMemo(
    () => `${nameA} 与 ${nameB}`,
    [nameA, nameB],
  );

  function move(delta: number) {
    const index = RELATION_TYPES.indexOf(active);
    const next =
      RELATION_TYPES[(index + delta + RELATION_TYPES.length) % RELATION_TYPES.length];
    if (!next) return;
    setActive(next);
    tabRefs.current[RELATION_TYPES.indexOf(next)]?.focus();
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label="切换关系视角"
        className="flex gap-2 rounded-full border border-line bg-surface/60 p-1"
      >
        {RELATION_TYPES.map((relation, index) => {
          const selected = relation === active;
          return (
            <button
              key={relation}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`tab-${relation}`}
              aria-selected={selected}
              aria-controls={`panel-${relation}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(relation)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  move(1);
                } else if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  move(-1);
                }
              }}
              className={cn(
                "flex-1 rounded-full px-3 py-1.5 text-sm transition-colors",
                selected
                  ? "bg-star text-star-contrast font-medium"
                  : "text-muted hover:text-fg",
              )}
            >
              {RELATION_LABELS[relation]}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
        tabIndex={0}
        className="mt-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-star"
      >
        <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
          <MatchGauge
            score={current.scores.overall}
            caption={LEVEL_LABELS[current.level]}
            className="justify-self-center"
          />
          <div className="space-y-2.5">
            {SCORE_ROWS.map((key) => (
              <ScoreBar
                key={key}
                label={SCORE_LABELS[key]}
                value={current.scores[key]}
              />
            ))}
          </div>
        </div>

        <p className="mt-5 text-[15px] leading-relaxed text-muted">
          {current.summary}
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-card border border-line bg-surface/60 p-4">
            <h3 className="text-sm font-semibold text-success">相处优势</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-muted">
              {current.strengths.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="text-success">
                    +
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-card border border-line bg-surface/60 p-4">
            <h3 className="text-sm font-semibold text-warn">潜在摩擦</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-muted">
              {current.challenges.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="text-warn">
                    !
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-4 rounded-card border border-star/30 bg-star/5 p-4 text-sm leading-relaxed text-fg">
          <span className="font-medium text-star">一句话建议：</span>
          {current.advice}
        </p>

        <p className="mt-3 text-xs text-muted">
          {label} · {RELATION_LABELS[active]}视角
        </p>
      </div>
    </div>
  );
}
