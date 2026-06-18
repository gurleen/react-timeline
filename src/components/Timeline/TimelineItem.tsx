import React, { memo, useRef } from 'react';
import { clsx } from 'clsx';
import { useDrag } from '../../hooks/useDrag';
import { useTween } from '../../hooks/useTween';
import { clamp, snapToGrid } from '../../utils/time';
import type { TimelineItem as TItem, TrackConfig, SnapConfig, RenderItemProps } from '../../types';
import styles from './TimelineItem.module.css';

interface TimelineItemProps<TData = unknown> {
  item: TItem<TData>;
  track: TrackConfig<TData>;
  zoom: number;
  trackHeight: number;
  isSelected: boolean;
  currentTime: number;
  duration: number;
  snap: SnapConfig;
  renderItem: (props: RenderItemProps<TData>) => React.ReactNode;
  onMove: (id: string, trackId: string, start: number, end: number) => void;
  onResize: (id: string, trackId: string, start: number, end: number) => void;
  onSelect: (id: string, multi: boolean) => void;
}

function TimelineItemInner<TData = unknown>({
  item,
  track,
  zoom,
  trackHeight,
  isSelected,
  currentTime,
  duration,
  snap,
  renderItem,
  onMove,
  onResize,
  onSelect,
}: TimelineItemProps<TData>) {
  const tweenedValues = useTween(item.keyframes, currentTime);

  const startRef = useRef(item.start);
  const endRef = useRef(item.end);
  startRef.current = item.start;
  endRef.current = item.end;

  function applySnap(time: number) {
    return snap.enabled ? snapToGrid(time, snap.interval) : time;
  }

  const bodyDrag = useDrag({
    onDragMove: (_e, state) => {
      const deltaTime = state.deltaX / zoom;
      const itemDuration = endRef.current - startRef.current;
      let newStart = applySnap(clamp(startRef.current + deltaTime, 0, duration - itemDuration));
      const newEnd = newStart + itemDuration;
      onMove(item.id, track.id, newStart, newEnd);
    },
  });

  const leftDrag = useDrag({
    onDragMove: (_e, state) => {
      const deltaTime = state.deltaX / zoom;
      const minDuration = 1 / zoom;
      const newStart = applySnap(clamp(startRef.current + deltaTime, 0, endRef.current - minDuration));
      onResize(item.id, track.id, newStart, endRef.current);
    },
  });

  const rightDrag = useDrag({
    onDragMove: (_e, state) => {
      const deltaTime = state.deltaX / zoom;
      const minDuration = 1 / zoom;
      const newEnd = applySnap(clamp(endRef.current + deltaTime, startRef.current + minDuration, duration));
      onResize(item.id, track.id, startRef.current, newEnd);
    },
  });

  const itemH = trackHeight - 6;
  const left = item.start * zoom;
  const width = Math.max(2, (item.end - item.start) * zoom);
  const bg = item.color ?? '#2b6cb0';

  return (
    <div
      className={clsx(styles.item, isSelected && styles.itemSelected)}
      style={{ left, width, height: itemH, background: bg }}
      onPointerDown={e => {
        e.stopPropagation();
        onSelect(item.id, e.metaKey || e.shiftKey || e.ctrlKey);
      }}
    >
      <div className={styles.resizeLeft} onPointerDown={leftDrag.onPointerDown} />
      <div className={styles.body} onPointerDown={bodyDrag.onPointerDown}>
        {renderItem({ item, track, isSelected, currentTime, tweenedValues })}
      </div>
      <div className={styles.resizeRight} onPointerDown={rightDrag.onPointerDown} />
    </div>
  );
}

export const TimelineItem = memo(TimelineItemInner) as typeof TimelineItemInner;
