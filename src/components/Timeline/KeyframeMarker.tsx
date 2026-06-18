import React from 'react';

interface KeyframeMarkerProps {
  x: number;
  trackHeight: number;
  color?: string;
}

export function KeyframeMarker({ x, trackHeight, color = '#f0a500' }: KeyframeMarkerProps) {
  const size = 8;
  const cy = trackHeight / 2;

  return (
    <svg
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: cy - size / 2,
        width: size,
        height: size,
        pointerEvents: 'none',
        zIndex: 4,
        overflow: 'visible',
      }}
    >
      <polygon
        points={`${size / 2},0 ${size},${size / 2} ${size / 2},${size} 0,${size / 2}`}
        fill={color}
        stroke="rgba(0,0,0,0.4)"
        strokeWidth={1}
      />
    </svg>
  );
}
