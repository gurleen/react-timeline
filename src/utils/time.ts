export function formatTime(seconds: number, showMs = true): string {
  const totalMs = Math.max(0, seconds * 1000);
  const ms = Math.floor(totalMs % 1000);
  const totalSec = Math.floor(totalMs / 1000);
  const s = totalSec % 60;
  const m = Math.floor(totalSec / 60) % 60;
  const h = Math.floor(totalSec / 3600);

  const pad2 = (n: number) => String(n).padStart(2, '0');
  const pad3 = (n: number) => String(n).padStart(3, '0');

  if (h > 0) {
    return showMs
      ? `${pad2(h)}:${pad2(m)}:${pad2(s)}.${pad3(ms)}`
      : `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  }
  return showMs ? `${pad2(m)}:${pad2(s)}.${pad3(ms)}` : `${pad2(m)}:${pad2(s)}`;
}

export function snapToGrid(time: number, interval: number): number {
  if (interval <= 0) return time;
  return Math.round(time / interval) * interval;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function getTickInterval(zoom: number): { major: number; minor: number } {
  if (zoom < 10) return { major: 60, minor: 10 };
  if (zoom < 50) return { major: 10, minor: 1 };
  if (zoom < 200) return { major: 1, minor: 0.1 };
  return { major: 0.1, minor: 0.01 };
}
