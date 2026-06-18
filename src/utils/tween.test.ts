import { describe, it, expect } from 'bun:test';
import { interpolate } from './tween';
import type { Keyframe } from '../types';

describe('interpolate', () => {
  it('returns {} for empty keyframes', () => {
    expect(interpolate([], 0.5)).toEqual({});
  });

  it('returns first value when time is before first keyframe', () => {
    const kfs: Keyframe[] = [{ time: 1, value: { x: 10 } }, { time: 2, value: { x: 20 } }];
    expect(interpolate(kfs, 0)).toEqual({ x: 10 });
  });

  it('returns last value when time is after last keyframe', () => {
    const kfs: Keyframe[] = [{ time: 1, value: { x: 10 } }, { time: 2, value: { x: 20 } }];
    expect(interpolate(kfs, 5)).toEqual({ x: 20 });
  });

  it('interpolates midpoint with linear easing', () => {
    const kfs: Keyframe[] = [
      { time: 0, value: { x: 0 }, easing: 'linear' },
      { time: 1, value: { x: 100 } },
    ];
    const result = interpolate(kfs, 0.5);
    expect(result.x).toBeCloseTo(50, 5);
  });

  it('step-start jumps at start', () => {
    const kfs: Keyframe[] = [
      { time: 0, value: { x: 0 }, easing: 'step-start' },
      { time: 1, value: { x: 100 } },
    ];
    expect(interpolate(kfs, 0.001).x).toBeCloseTo(100, 0);
    expect(interpolate(kfs, 0).x).toBeCloseTo(0, 0);
  });

  it('step-end stays at start value until end', () => {
    const kfs: Keyframe[] = [
      { time: 0, value: { x: 0 }, easing: 'step-end' },
      { time: 1, value: { x: 100 } },
    ];
    expect(interpolate(kfs, 0.999).x).toBeCloseTo(0, 0);
    expect(interpolate(kfs, 1).x).toBeCloseTo(100, 0);
  });

  it('interpolates multiple properties independently', () => {
    const kfs: Keyframe[] = [
      { time: 0, value: { x: 0, y: 100 }, easing: 'linear' },
      { time: 1, value: { x: 200, y: 0 } },
    ];
    const result = interpolate(kfs, 0.25);
    expect(result.x).toBeCloseTo(50, 4);
    expect(result.y).toBeCloseTo(75, 4);
  });

  it('handles unsorted keyframes', () => {
    const kfs: Keyframe[] = [
      { time: 1, value: { x: 100 } },
      { time: 0, value: { x: 0 }, easing: 'linear' },
    ];
    expect(interpolate(kfs, 0.5).x).toBeCloseTo(50, 5);
  });
});
