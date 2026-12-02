import { SignCard } from "@/components/zodiac/sign-card";
import type { SignCardData } from "@/lib/sign-card-data";
import { cn } from "@/lib/utils";

export interface SignGridProps {
  signs: readonly SignCardData[];
  className?: string;
  /** 列数：explorer 用 3 列，首页精简用 4 列 */
  columns?: 2 | 3 | 4;
}

const grids = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const;

export function SignGrid({ signs, className, columns = 3 }: SignGridProps) {
  return (
    <ul className={cn("grid gap-4", grids[columns], className)}>
      {signs.map((sign) => (
        <li key={sign.slug}>
          <SignCard sign={sign} />
        </li>
      ))}
    </ul>
  );
}
