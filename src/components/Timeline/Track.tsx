import React from 'react';
import { clsx } from 'clsx';
import type { TrackConfig, SnapConfig, RenderItemProps } from '../../types';
import { TimelineItem } from './TimelineItem';
import { KeyframeMarker } from './KeyframeMarker';
import { DEFAULT_TRACK_HEIGHT } from '../../types';
import styles from './Track.module.css';

interface TrackProps<TData = unknown> {
  track: TrackConfig<TData>;
  zoom: number;
  selectedItemIds: Set<string>;
  currentTime: number;
  duration: number;
  snap: SnapConfig;
  renderItem: (props: RenderItemProps<TData>) => React.ReactNode;
  onItemMove: (id: string, trackId: string, start: number, end: number) => void;
  onItemResize: (id: string, trackId: string, start: number, end: number) => void;
  onItemSelect: (id: string, multi: boolean) => void;
}

export function Track<TData = unknown>({
  track,
  zoom,
  selectedItemIds,
  currentTime,
  duration,
  snap,
  renderItem,
  onItemMove,
  onItemResize,
  onItemSelect,
}: TrackProps<TData>) {
  const height = track.height ?? DEFAULT_TRACK_HEIGHT;

  if (track.hidden) return null;

  return (
    <div
      className={clsx(styles.track)}
      style={{ height }}
    >
      {track.items.map(item => (
        <TimelineItem
          key={item.id}
          item={item}
          track={track}
          zoom={zoom}
          trackHeight={height}
          isSelected={selectedItemIds.has(item.id)}
          currentTime={currentTime}
          duration={duration}
          snap={snap}
          renderItem={renderItem}
          onMove={onItemMove}
          onResize={onItemResize}
          onSelect={onItemSelect}
        />
      ))}
      {track.items.flatMap(item =>
        (item.keyframes ?? []).map((kf, ki) => (
          <KeyframeMarker
            key={`${item.id}-kf-${ki}`}
            x={kf.time * zoom}
            trackHeight={height}
          />
        )),
      )}
      {track.locked && <div className={styles.lockedOverlay} />}
    </div>
  );
}
