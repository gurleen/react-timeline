import React from 'react';
import { Button, ButtonGroup } from '@blueprintjs/core';
import { formatTime, clamp } from '../../utils/time';
import { MIN_ZOOM, MAX_ZOOM } from '../../types';
import styles from './TransportControls.module.css';

interface TransportControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  zoom: number;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onZoomChange: (zoom: number) => void;
}

export function TransportControls({
  isPlaying,
  currentTime,
  duration,
  zoom,
  onPlay,
  onPause,
  onStop,
  onZoomChange,
}: TransportControlsProps) {
  return (
    <div className={styles.controls}>
      <ButtonGroup minimal>
        <Button
          icon={isPlaying ? 'pause' : 'play'}
          small
          onClick={isPlaying ? onPause : onPlay}
          title={isPlaying ? 'Pause' : 'Play'}
        />
        <Button
          icon="stop"
          small
          onClick={onStop}
          title="Stop"
        />
      </ButtonGroup>

      <div className={styles.timeDisplay}>
        {formatTime(currentTime)} / {formatTime(duration)}
      </div>

      <div className={styles.zoomGroup}>
        <ButtonGroup minimal>
          <Button
            icon="zoom-out"
            small
            onClick={() => onZoomChange(clamp(zoom / 1.5, MIN_ZOOM, MAX_ZOOM))}
            title="Zoom out"
          />
          <Button
            icon="zoom-in"
            small
            onClick={() => onZoomChange(clamp(zoom * 1.5, MIN_ZOOM, MAX_ZOOM))}
            title="Zoom in"
          />
        </ButtonGroup>
        <span className={styles.zoomLabel}>{zoom.toFixed(0)} px/s</span>
      </div>
    </div>
  );
}
