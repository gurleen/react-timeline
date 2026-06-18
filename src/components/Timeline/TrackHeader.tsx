import React from 'react';
import { Icon } from '@blueprintjs/core';
import type { TrackConfig } from '../../types';
import { DEFAULT_TRACK_HEIGHT } from '../../types';
import styles from './TrackHeader.module.css';

interface TrackHeaderProps<TData = unknown> {
  track: TrackConfig<TData>;
  renderTrackHeader?: (track: TrackConfig<TData>) => React.ReactNode;
}

export function TrackHeader<TData = unknown>({ track, renderTrackHeader }: TrackHeaderProps<TData>) {
  const height = track.height ?? DEFAULT_TRACK_HEIGHT;

  if (track.hidden) return <div style={{ height }} />;

  return (
    <div className={styles.header} style={{ height }}>
      {renderTrackHeader ? (
        renderTrackHeader(track)
      ) : (
        <>
          <span className={styles.label} title={track.label}>
            {track.label}
          </span>
          <div className={styles.icons}>
            {track.locked && <Icon icon="lock" size={12} />}
          </div>
        </>
      )}
    </div>
  );
}
