import React, { useRef, useEffect, useCallback, useState } from 'react';
import type { TrackConfig, SnapConfig, RenderItemProps } from '../../types';
import { DEFAULT_RULER_HEIGHT } from '../../types';
import { TimelineRuler } from './TimelineRuler';
import { Track } from './Track';
import { Playhead } from './Playhead';
import styles from './TrackArea.module.css';

interface TrackAreaProps<TData = unknown> {
  tracks: TrackConfig<TData>[];
  duration: number;
  zoom: number;
  currentTime: number;
  selectedItemIds: Set<string>;
  snap: SnapConfig;
  rulerHeight?: number;
  renderItem: (props: RenderItemProps<TData>) => React.ReactNode;
  onItemMove: (id: string, trackId: string, start: number, end: number) => void;
  onItemResize: (id: string, trackId: string, start: number, end: number) => void;
  onItemSelect: (id: string, multi: boolean) => void;
  onSeek: (time: number) => void;
  onScroll: (scrollLeft: number) => void;
  headerPanelRef: React.RefObject<HTMLDivElement | null>;
  isPlaying: boolean;
}

export function TrackArea<TData = unknown>({
  tracks,
  duration,
  zoom,
  currentTime,
  selectedItemIds,
  snap,
  rulerHeight = DEFAULT_RULER_HEIGHT,
  renderItem,
  onItemMove,
  onItemResize,
  onItemSelect,
  onSeek,
  onScroll,
  headerPanelRef,
  isPlaying,
}: TrackAreaProps<TData>) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      setContainerWidth(entries[0]?.contentRect.width ?? 0);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleScroll = useCallback(() => {
    const el = outerRef.current;
    if (!el) return;
    onScroll(el.scrollLeft);
    if (headerPanelRef.current) {
      headerPanelRef.current.scrollTop = el.scrollTop;
    }
  }, [onScroll, headerPanelRef]);

  // Auto-scroll to keep playhead visible during playback
  useEffect(() => {
    if (!isPlaying) return;
    const el = outerRef.current;
    if (!el) return;
    const playheadX = currentTime * zoom;
    const { scrollLeft, clientWidth } = el;
    if (playheadX > scrollLeft + clientWidth - 80) {
      el.scrollLeft = playheadX - clientWidth / 2;
    }
  }, [currentTime, zoom, isPlaying]);

  const totalWidth = duration * zoom;

  return (
    <div
      ref={outerRef}
      className={styles.outer}
      data-track-area=""
      onScroll={handleScroll}
    >
      <div
        className={styles.inner}
        style={{ width: Math.max(totalWidth, containerWidth) }}
      >
        <TimelineRuler
          zoom={zoom}
          duration={duration}
          height={rulerHeight}
          onSeek={onSeek}
          containerWidth={containerWidth}
        />
        {tracks.map(track => (
          <Track
            key={track.id}
            track={track}
            zoom={zoom}
            selectedItemIds={selectedItemIds}
            currentTime={currentTime}
            duration={duration}
            snap={snap}
            renderItem={renderItem}
            onItemMove={onItemMove}
            onItemResize={onItemResize}
            onItemSelect={onItemSelect}
          />
        ))}
        <Playhead
          currentTime={currentTime}
          zoom={zoom}
          duration={duration}
          onSeek={onSeek}
        />
      </div>
    </div>
  );
}
