import { useMemo } from 'react';
import type { Keyframe } from '../types';
import { interpolate } from '../utils/tween';

export function useTween(
  keyframes: Keyframe[] | undefined,
  currentTime: number,
): Record<string, number> {
  return useMemo(() => {
    if (!keyframes || keyframes.length === 0) return {};
    return interpolate(keyframes, currentTime);
  }, [keyframes, currentTime]);
}
