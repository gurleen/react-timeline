import type { EasingType } from '../types';

export const linear = (t: number): number => t;
export const easeIn = (t: number): number => t * t;
export const easeOut = (t: number): number => t * (2 - t);
export const easeInOut = (t: number): number =>
  t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
export const stepStart = (t: number): number => (t > 0 ? 1 : 0);
export const stepEnd = (t: number): number => (t >= 1 ? 1 : 0);

export function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): (t: number) => number {
  const NEWTON_ITERATIONS = 4;
  const NEWTON_MIN_SLOPE = 0.001;
  const SUBDIVISION_PRECISION = 1e-7;
  const SUBDIVISION_MAX_ITERATIONS = 10;

  function sampleCurveX(t: number): number {
    return (((1.0 - 3.0 * x2 + 3.0 * x1) * t + (3.0 * x2 - 6.0 * x1)) * t + 3.0 * x1) * t;
  }

  function sampleCurveY(t: number): number {
    return (((1.0 - 3.0 * y2 + 3.0 * y1) * t + (3.0 * y2 - 6.0 * y1)) * t + 3.0 * y1) * t;
  }

  function sampleCurveDerivativeX(t: number): number {
    return ((3.0 * (1.0 - 3.0 * x2 + 3.0 * x1) * t + 2.0 * (3.0 * x2 - 6.0 * x1)) * t) + 3.0 * x1;
  }

  function solveCurveX(x: number): number {
    // Newton-Raphson iteration
    let t2 = x;
    for (let i = 0; i < NEWTON_ITERATIONS; i++) {
      const slope = sampleCurveDerivativeX(t2);
      if (Math.abs(slope) < 1e-6) break;
      t2 -= (sampleCurveX(t2) - x) / slope;
    }
    if (Math.abs(sampleCurveDerivativeX(t2)) >= NEWTON_MIN_SLOPE) return t2;

    // Binary subdivision fallback
    let t0 = 0, t1 = 1;
    t2 = x;
    for (let i = 0; i < SUBDIVISION_MAX_ITERATIONS; i++) {
      const xEst = sampleCurveX(t2) - x;
      if (Math.abs(xEst) < SUBDIVISION_PRECISION) break;
      if (xEst > 0) t1 = t2;
      else t0 = t2;
      t2 = (t1 + t0) / 2;
    }
    return t2;
  }

  return (t: number) => sampleCurveY(solveCurveX(t));
}

export const EASING_MAP: Record<EasingType, (t: number) => number> = {
  'linear': linear,
  'ease-in': easeIn,
  'ease-out': easeOut,
  'ease-in-out': easeInOut,
  'step-start': stepStart,
  'step-end': stepEnd,
};
