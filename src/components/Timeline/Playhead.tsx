import React from 'react';
import { useDrag } from '../../hooks/useDrag';
import { clamp } from '../../utils/time';
import styles from './Playhead.module.css';

interface PlayheadProps {
  currentTime: number;
  zoom: number;
  duration: number;
  onSeek: (time: number) => void;
}

export function Playhead({ currentTime, zoom, duration, onSeek }: PlayheadProps) {
  const { onPointerDown } = useDrag({
    onDragMove: (e, state) => {
      const newTime = clamp(currentTime + state.deltaX / zoom, 0, duration);
      onSeek(newTime);
    },
  });

  return (
    <div
      className={styles.playhead}
      style={{ left: currentTime * zoom }}
    >
      <div className={styles.handle} onPointerDown={onPointerDown}>
        <div className={styles.handleTriangle} />
      </div>
    </div>
  );
}
