import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** 组合 className：clsx 处理条件，tailwind-merge 消解冲突 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
