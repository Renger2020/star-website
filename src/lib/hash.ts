/**
 * 确定性伪随机：同一输入永远得到同一结果。
 *
 * 为什么不用 Math.random：运势与配对结果要在服务端预渲染，客户端再次渲染时必须一致，
 * 否则会出现 hydration 不匹配；同时确定性结果可以被 CDN 缓存、被分享链接复现。
 */

/** FNV-1a 32 位哈希 */
export function hashString(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** 从数组里按 seed 稳定取一项 */
export function pickFrom<T>(seed: string, items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error("pickFrom: 数组不能为空");
  }
  const index = hashString(seed) % items.length;
  return items[index] as T;
}

/** 稳定抖动：返回 [min, max] 闭区间内的整数 */
export function jitter(seed: string, min: number, max: number): number {
  const span = max - min + 1;
  return min + (hashString(`${seed}#jitter`) % span);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
