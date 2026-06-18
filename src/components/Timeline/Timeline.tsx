import React, { useReducer, useEffect, useCallback, useImperativeHandle, useRef } from 'react';
import { clsx } from 'clsx';
import {
  timelineReducer,
  createInitialState,
  TimelineStateContext,
  TimelineDispatchContext,
} from '../../context/TimelineContext';
import { usePlayback } from '../../hooks/usePlayback';
import type { TimelineProps, TimelineHandle, TimelineItem } from '../../types';
import {
  DEFAULT_ZOOM,
  DEFAULT_HEADER_WIDTH,
  DEFAULT_RULER_HEIGHT,
  MIN_ZOOM,
  MAX_ZOOM,
} from '../../types';
import { clamp } from '../../utils/time';
import { TransportControls } from './TransportControls';
import { TrackArea } from './TrackArea';
import { TrackHeader } from './TrackHeader';
import styles from './Timeline.module.css';

function TimelineInner<TData = unknown>(
  props: TimelineProps<TData>,
  ref: React.ForwardedRef<TimelineHandle>,
) {
  const {
    tracks,
    duration,
    currentTime: controlledTime,
    defaultCurrentTime = 0,
    onTimeChange,
    isPlaying: controlledPlaying,
    onPlayingChange,
    zoom: controlledZoom,
    onZoomChange,
    snap = { enabled: false, interval: 1 },
    onItemChange,
    onItemSelect,
    renderItem,
    renderTrackHeader,
    darkMode = false,
    headerWidth = DEFAULT_HEADER_WIDTH,
    rulerHeight = DEFAULT_RULER_HEIGHT,
    className,
    style,
  } = props;

  const isControlledTime = controlledTime !== undefined;
  const isControlledPlaying = controlledPlaying !== undefined;
  const isControlledZoom = controlledZoom !== undefined;

  const [state, dispatch] = useReducer(
    timelineReducer,
    null,
    () =>
      createInitialState(
        duration,
        tracks as import('../../types').TrackConfig[],
        controlledZoom ?? DEFAULT_ZOOM,
        snap,
        defaultCurrentTime,
      ),
  );

  const headerPanelRef = useRef<HTMLDivElement>(null);

  // Sync controlled props into internal state
  useEffect(() => {
    if (isControlledTime && Math.abs(state.currentTime - controlledTime) > 0.001) {
      dispatch({ type: 'SET_TIME', payload: controlledTime });
    }
  }, [controlledTime, isControlledTime]);

  useEffect(() => {
    if (isControlledPlaying && state.isPlaying !== controlledPlaying) {
      dispatch({ type: controlledPlaying ? 'PLAY' : 'PAUSE' });
    }
  }, [controlledPlaying, isControlledPlaying]);

  useEffect(() => {
    if (isControlledZoom && state.zoom !== controlledZoom) {
      dispatch({ type: 'SET_ZOOM', payload: controlledZoom });
    }
  }, [controlledZoom, isControlledZoom]);

  useEffect(() => {
    dispatch({ type: 'SET_TRACKS', payload: tracks as import('../../types').TrackConfig[] });
  }, [tracks]);

  const handleTimeChange = useCallback(
    (time: number) => {
      dispatch({ type: 'SET_TIME', payload: time });
      onTimeChange?.(time);
    },
    [onTimeChange],
  );

  const handleStop = useCallback(() => {
    dispatch({ type: 'STOP' });
    onPlayingChange?.(false);
    onTimeChange?.(0);
  }, [onPlayingChange, onTimeChange]);

  usePlayback({
    isPlaying: state.isPlaying,
    currentTime: state.currentTime,
    duration: state.duration,
    onTimeChange: handleTimeChange,
    onStop: handleStop,
  });

  const handlePlay = useCallback(() => {
    dispatch({ type: 'PLAY' });
    onPlayingChange?.(true);
  }, [onPlayingChange]);

  const handlePause = useCallback(() => {
    dispatch({ type: 'PAUSE' });
    onPlayingChange?.(false);
  }, [onPlayingChange]);

  const handleSeek = useCallback(
    (time: number) => {
      dispatch({ type: 'SET_TIME', payload: time });
      onTimeChange?.(time);
    },
    [onTimeChange],
  );

  const handleZoomChange = useCallback(
    (zoom: number) => {
      const clamped = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
      dispatch({ type: 'SET_ZOOM', payload: clamped });
      onZoomChange?.(clamped);
    },
    [onZoomChange],
  );

  const handleItemMove = useCallback(
    (id: string, trackId: string, start: number, end: number) => {
      dispatch({ type: 'MOVE_ITEM', payload: { id, trackId, start, end } });
      const track = state.tracks.find(t => t.id === trackId);
      const item = track?.items.find(i => i.id === id);
      if (item && onItemChange) {
        onItemChange({ ...item, start, end } as TimelineItem<TData>, trackId);
      }
    },
    [state.tracks, onItemChange],
  );

  const handleItemResize = useCallback(
    (id: string, trackId: string, start: number, end: number) => {
      dispatch({ type: 'RESIZE_ITEM', payload: { id, trackId, start, end } });
      const track = state.tracks.find(t => t.id === trackId);
      const item = track?.items.find(i => i.id === id);
      if (item && onItemChange) {
        onItemChange({ ...item, start, end } as TimelineItem<TData>, trackId);
      }
    },
    [state.tracks, onItemChange],
  );

  const handleItemSelect = useCallback(
    (id: string, multi: boolean) => {
      dispatch({ type: 'SELECT_ITEM', payload: { id, multi } });
    },
    [],
  );

  const handleScroll = useCallback(
    (scrollLeft: number) => dispatch({ type: 'SET_SCROLL', payload: scrollLeft }),
    [],
  );

  useImperativeHandle(
    ref,
    () => ({
      play: handlePlay,
      pause: handlePause,
      stop: handleStop,
      seek: handleSeek,
      getSelectedItems: () => {
        const items: TimelineItem[] = [];
        for (const track of state.tracks) {
          for (const item of track.items) {
            if (state.selectedItemIds.has(item.id)) items.push(item as TimelineItem);
          }
        }
        return items;
      },
    }),
    [handlePlay, handlePause, handleStop, handleSeek, state.tracks, state.selectedItemIds],
  );

  return (
    <TimelineStateContext.Provider value={state}>
      <TimelineDispatchContext.Provider value={dispatch}>
        <div
          className={clsx(styles.root, darkMode && 'bp6-dark', className)}
          style={style}
          onClick={() => dispatch({ type: 'DESELECT_ALL' })}
        >
          <TransportControls
            isPlaying={state.isPlaying}
            currentTime={state.currentTime}
            duration={state.duration}
            zoom={state.zoom}
            onPlay={handlePlay}
            onPause={handlePause}
            onStop={handleStop}
            onZoomChange={handleZoomChange}
          />
          <div className={styles.body}>
            <div
              ref={headerPanelRef}
              className={styles.headerPanel}
              style={{ width: headerWidth }}
            >
              <div className={styles.headerSpacer} style={{ height: rulerHeight }} />
              {state.tracks.map(track => (
                <TrackHeader
                  key={track.id}
                  track={track as import('../../types').TrackConfig<TData>}
                  renderTrackHeader={renderTrackHeader}
                />
              ))}
            </div>
            <TrackArea
              tracks={state.tracks as import('../../types').TrackConfig<TData>[]}
              duration={state.duration}
              zoom={state.zoom}
              currentTime={state.currentTime}
              selectedItemIds={state.selectedItemIds}
              snap={state.snap}
              rulerHeight={rulerHeight}
              renderItem={renderItem}
              onItemMove={handleItemMove}
              onItemResize={handleItemResize}
              onItemSelect={handleItemSelect}
              onSeek={handleSeek}
              onScroll={handleScroll}
              headerPanelRef={headerPanelRef}
              isPlaying={state.isPlaying}
            />
          </div>
        </div>
      </TimelineDispatchContext.Provider>
    </TimelineStateContext.Provider>
  );
}

export const Timeline = React.forwardRef(TimelineInner) as <TData = unknown>(
  props: TimelineProps<TData> & { ref?: React.Ref<TimelineHandle> },
) => React.ReactElement;
