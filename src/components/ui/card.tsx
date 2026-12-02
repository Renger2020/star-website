import Link from "next/link";
import type { ComponentProps, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Tone = "solid" | "outline" | "glow";

const tones: Record<Tone, string> = {
  solid: "border border-line bg-surface/80",
  outline: "border border-line bg-transparent",
  glow: "border border-line-strong bg-surface/70 shadow-[0_0_0_1px_var(--glow),var(--shadow-card)]",
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: Tone;
  /** 内边距档位：紧凑卡片用 sm */
  padding?: "none" | "sm" | "md" | "lg";
}

const paddings = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
} as const;

export function Card({
  tone = "solid",
  padding = "md",
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-card backdrop-blur-[2px]",
        tones[tone],
        paddings[padding],
        className,
      )}
      {...props}
    />
  );
}

export type CardLinkProps = ComponentProps<typeof Link> & {
  tone?: Tone;
  padding?: keyof typeof paddings;
};

/** 整卡可点击：用 <a> 包裹内容，避免嵌套交互元素造成的可访问性问题 */
export function CardLink({
  tone = "solid",
  padding = "md",
  className,
  ...props
}: CardLinkProps) {
  return (
    <Link
      className={cn(
        "group block rounded-card backdrop-blur-[2px] transition-colors",
        "hover:border-star/60 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-star",
        tones[tone],
        paddings[padding],
        className,
      )}
      {...props}
    />
  );
}
