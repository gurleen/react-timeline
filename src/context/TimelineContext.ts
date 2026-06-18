import React from 'react';
import type { TrackConfig, SnapConfig } from '../types';
import { DEFAULT_ZOOM } from '../types';

export interface TimelineState {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  zoom: number;
  scrollLeft: number;
  selectedItemIds: Set<string>;
  tracks: TrackConfig[];
  snap: SnapConfig;
}

export type TimelineAction =
  | { type: 'SET_TIME'; payload: number }
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'STOP' }
  | { type: 'SET_ZOOM'; payload: number }
  | { type: 'SET_SCROLL'; payload: number }
  | { type: 'SELECT_ITEM'; payload: { id: string; multi: boolean } }
  | { type: 'DESELECT_ALL' }
  | { type: 'MOVE_ITEM'; payload: { id: string; trackId: string; start: number; end: number } }
  | { type: 'RESIZE_ITEM'; payload: { id: string; trackId: string; start: number; end: number } }
  | { type: 'SET_TRACKS'; payload: TrackConfig[] };

export function createInitialState(
  duration: number,
  tracks: TrackConfig[],
  zoom = DEFAULT_ZOOM,
  snap: SnapConfig = { enabled: false, interval: 1 },
  defaultCurrentTime = 0,
): TimelineState {
  return {
    currentTime: defaultCurrentTime,
    duration,
    isPlaying: false,
    zoom,
    scrollLeft: 0,
    selectedItemIds: new Set(),
    tracks,
    snap,
  };
}

function updateItemInTracks(
  tracks: TrackConfig[],
  trackId: string,
  itemId: string,
  update: { start: number; end: number },
): TrackConfig[] {
  return tracks.map(track => {
    if (track.id !== trackId) return track;
    return {
      ...track,
      items: track.items.map(item =>
        item.id === itemId ? { ...item, ...update } : item,
      ),
    };
  });
}

export function timelineReducer(
  state: TimelineState,
  action: TimelineAction,
): TimelineState {
  switch (action.type) {
    case 'SET_TIME':
      return { ...state, currentTime: Math.max(0, Math.min(action.payload, state.duration)) };
    case 'PLAY':
      return { ...state, isPlaying: true };
    case 'PAUSE':
      return { ...state, isPlaying: false };
    case 'STOP':
      return { ...state, isPlaying: false, currentTime: 0 };
    case 'SET_ZOOM':
      return { ...state, zoom: action.payload };
    case 'SET_SCROLL':
      return { ...state, scrollLeft: action.payload };
    case 'SELECT_ITEM': {
      const { id, multi } = action.payload;
      if (multi) {
        const next = new Set(state.selectedItemIds);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return { ...state, selectedItemIds: next };
      }
      return { ...state, selectedItemIds: new Set([id]) };
    }
    case 'DESELECT_ALL':
      return { ...state, selectedItemIds: new Set() };
    case 'MOVE_ITEM':
    case 'RESIZE_ITEM': {
      const { id, trackId, start, end } = action.payload;
      return {
        ...state,
        tracks: updateItemInTracks(state.tracks, trackId, id, { start, end }),
      };
    }
    case 'SET_TRACKS':
      return { ...state, tracks: action.payload };
    default:
      return state;
  }
}

export const TimelineStateContext = React.createContext<TimelineState | null>(null);
export const TimelineDispatchContext = React.createContext<React.Dispatch<TimelineAction> | null>(null);

export function useTimelineState(): TimelineState {
  const ctx = React.useContext(TimelineStateContext);
  if (!ctx) throw new Error('useTimelineState must be used inside <Timeline>');
  return ctx;
}

export function useTimelineDispatch(): React.Dispatch<TimelineAction> {
  const ctx = React.useContext(TimelineDispatchContext);
  if (!ctx) throw new Error('useTimelineDispatch must be used inside <Timeline>');
  return ctx;
}
