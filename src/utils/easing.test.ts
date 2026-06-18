import { describe, it, expect } from 'bun:test';
import { linear, easeIn, easeOut, easeInOut, stepStart, stepEnd, EASING_MAP } from './easing';

describe('easing functions', () => {
  const fns = { linear, easeIn, easeOut, easeInOut, stepStart, stepEnd };

  for (const [name, fn] of Object.entries(fns)) {
    it(`${name}: f(0) = 0`, () => expect(fn(0)).toBe(0));
    it(`${name}: f(1) = 1`, () => expect(fn(1)).toBe(1));
  }

  it('linear: f(0.5) = 0.5', () => expect(linear(0.5)).toBe(0.5));
  it('easeIn: f(0.5) < 0.5 (slow start)', () => expect(easeIn(0.5)).toBeLessThan(0.5));
  it('easeOut: f(0.5) > 0.5 (fast start)', () => expect(easeOut(0.5)).toBeGreaterThan(0.5));
  it('stepStart: f(0.5) = 1', () => expect(stepStart(0.5)).toBe(1));
  it('stepEnd: f(0.5) = 0', () => expect(stepEnd(0.5)).toBe(0));

  it('EASING_MAP has all EasingType keys', () => {
    const expected = ['linear', 'ease-in', 'ease-out', 'ease-in-out', 'step-start', 'step-end'];
    for (const key of expected) {
      expect(EASING_MAP).toHaveProperty(key);
    }
  });
});
