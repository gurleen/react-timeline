import { describe, it, expect } from 'bun:test';
import { formatTime, snapToGrid, clamp } from './time';

describe('formatTime', () => {
  it('formats 0 seconds', () => expect(formatTime(0)).toBe('00:00.000'));
  it('formats 60 seconds', () => expect(formatTime(60)).toBe('01:00.000'));
  it('formats 3600 seconds with hours', () => expect(formatTime(3600)).toBe('01:00:00.000'));
  it('formats fractional seconds', () => expect(formatTime(1.5)).toBe('00:01.500'));
  it('formats without ms when showMs=false', () => expect(formatTime(90, false)).toBe('01:30'));
  it('formats hours without ms', () => expect(formatTime(3661, false)).toBe('01:01:01'));
});

describe('snapToGrid', () => {
  it('snaps to nearest interval', () => {
    expect(snapToGrid(0.7, 0.5)).toBeCloseTo(0.5, 5);
    expect(snapToGrid(0.8, 0.5)).toBeCloseTo(1.0, 5);
  });
  it('returns value unchanged when interval is 0', () => {
    expect(snapToGrid(1.234, 0)).toBe(1.234);
  });
  it('snaps exactly on grid', () => {
    expect(snapToGrid(2.0, 1.0)).toBeCloseTo(2.0, 5);
  });
});

describe('clamp', () => {
  it('clamps below min', () => expect(clamp(-5, 0, 10)).toBe(0));
  it('clamps above max', () => expect(clamp(15, 0, 10)).toBe(10));
  it('passes through mid-range value', () => expect(clamp(5, 0, 10)).toBe(5));
});
