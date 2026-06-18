import type { Keyframe } from '../types';
import { EASING_MAP, linear } from './easing';

export function interpolate(
  keyframes: Keyframe[],
  time: number,
): Record<string, number> {
  if (!keyframes || keyframes.length === 0) return {};

  const sorted = [...keyframes].sort((a, b) => a.time - b.time);

  if (time <= sorted[0]!.time) return { ...sorted[0]!.value } as Record<string, number>;
  if (time >= sorted[sorted.length - 1]!.time)
    return { ...sorted[sorted.length - 1]!.value } as Record<string, number>;

  // Binary search for bracketing pair
  let lo = 0, hi = sorted.length - 2;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid + 1]!.time <= time) lo = mid + 1;
    else hi = mid;
  }

  const a = sorted[lo]!;
  const b = sorted[lo + 1]!;

  const rawT = (time - a.time) / (b.time - a.time);
  const easeFn = a.easing ? (EASING_MAP[a.easing] ?? linear) : linear;
  const t = easeFn(rawT);

  const result: Record<string, number> = {};

  const aVal = a.value as Record<string, number>;
  const bVal = b.value as Record<string, number>;

  const keys = new Set([...Object.keys(aVal), ...Object.keys(bVal)]);
  for (const key of keys) {
    const aNum = aVal[key];
    const bNum = bVal[key];
    if (aNum !== undefined && bNum !== undefined) {
      result[key] = aNum + (bNum - aNum) * t;
    } else if (aNum !== undefined) {
      result[key] = aNum;
    } else if (bNum !== undefined) {
      result[key] = bNum;
    }
  }

  return result;
}
