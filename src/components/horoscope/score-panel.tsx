import { ScoreBar } from "@/components/ui/score-bar";
import { SCORE_LABELS } from "@/types/horoscope";
import type { HoroscopeScores } from "@/types/horoscope";
import { cn } from "@/lib/utils";

export interface ScorePanelProps {
  scores: HoroscopeScores;
  className?: string;
}

/** 五项指数面板：综合在前，其余四项在下 */
export function ScorePanel({ scores, className }: ScorePanelProps) {
  const keys = ["overall", "love", "career", "wealth", "health"] as const;

  return (
    <div className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {keys.map((key) => (
        <ScoreBar
          key={key}
          label={SCORE_LABELS[key]}
          value={scores[key]}
          className={key === "overall" ? "sm:col-span-2" : undefined}
        />
      ))}
    </div>
  );
}
