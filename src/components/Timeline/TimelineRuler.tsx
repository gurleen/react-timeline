import React, { useRef, useCallback } from 'react';
import { useDrag } from '../../hooks/useDrag';
import { formatTime, getTickInterval, clamp } from '../../utils/time';
import styles from './TimelineRuler.module.css';

interface TimelineRulerProps {
  zoom: number;
  duration: number;
  height: number;
  onSeek: (time: number) => void;
  containerWidth: number;
}

export function TimelineRuler({
  zoom,
  duration,
  height,
  onSeek,
  containerWidth,
}: TimelineRulerProps) {
  const rulerRef = useRef<HTMLDivElement>(null);

  const timeFromClientX = useCallback(
    (clientX: number) => {
      const rect = rulerRef.current?.getBoundingClientRect();
      if (!rect) return 0;
      const scrollLeft = rulerRef.current?.closest('[data-track-area]')?.scrollLeft ?? 0;
      return clamp((clientX - rect.left + scrollLeft) / zoom, 0, duration);
    },
    [zoom, duration],
  );

  const { onPointerDown } = useDrag({
    threshold: 0,
    onDragStart: (e) => onSeek(timeFromClientX(e.clientX)),
    onDragMove: (e) => onSeek(timeFromClientX(e.clientX)),
  });

  const { major, minor } = getTickInterval(zoom);
  const totalWidth = duration * zoom;

  const ticks: React.ReactNode[] = [];
  const majorH = height * 0.65;
  const minorH = height * 0.35;
  const labelY = height - 4;

  // Minor ticks
  let t = 0;
  while (t <= duration + minor * 0.01) {
    const x = t * zoom;
    const isMajor = Math.abs(t % major) < minor * 0.01 || Math.abs(t % major - major) < minor * 0.01;
    if (!isMajor) {
      ticks.push(
        <line key={`m${t.toFixed(5)}`} x1={x} y1={height - minorH} x2={x} y2={height} stroke="rgba(255,255,255,0.15)" strokeWidth={1} />,
      );
    }
    t = Math.round((t + minor) / minor) * minor;
  }

  // Major ticks
  t = 0;
  while (t <= duration + major * 0.01) {
    const x = t * zoom;
    ticks.push(
      <line key={`M${t.toFixed(5)}`} x1={x} y1={height - majorH} x2={x} y2={height} stroke="rgba(255,255,255,0.3)" strokeWidth={1} />,
    );
    ticks.push(
      <text
        key={`L${t.toFixed(5)}`}
        x={x + 3}
        y={labelY}
        fill="rgba(255,255,255,0.55)"
        fontSize={10}
        fontFamily="monospace"
      >
        {formatTime(t, zoom > 100)}
      </text>,
    );
    t = Math.round((t + major) / major) * major;
  }

  return (
    <div
      ref={rulerRef}
      className={styles.ruler}
      style={{ height }}
      onPointerDown={e => {
        // Direct click to seek without drag threshold
        const time = timeFromClientX(e.clientX);
        onSeek(time);
        onPointerDown(e);
      }}
    >
      <svg
        className={styles.rulerSvg}
        height={height}
        width={Math.max(totalWidth, containerWidth)}
      >
        {ticks}
      </svg>
    </div>
  );
}
