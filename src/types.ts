export type EasingType =
  | 'linear'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  | 'step-start'
  | 'step-end';

export interface Keyframe<T extends Record<string, number> = Record<string, number>> {
  time: number;
  value: Partial<T>;
  easing?: EasingType;
}

export interface TimelineItem<TData = unknown> {
  id: string;
  start: number;
  end: number;
  data: TData;
  keyframes?: Keyframe[];
  color?: string;
}

export interface TrackConfig<TData = unknown> {
  id: string;
  label: string;
  height?: number;
  items: TimelineItem<TData>[];
  locked?: boolean;
  hidden?: boolean;
}

export interface SnapConfig {
  enabled: boolean;
  interval: number;
}

export interface RenderItemProps<TData = unknown> {
  item: TimelineItem<TData>;
  track: TrackConfig<TData>;
  isSelected: boolean;
  currentTime: number;
  tweenedValues: Record<string, number>;
}

export interface TimelineProps<TData = unknown> {
  tracks: TrackConfig<TData>[];
  duration: number;
  currentTime?: number;
  defaultCurrentTime?: number;
  onTimeChange?: (time: number) => void;
  isPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  zoom?: number;
  onZoomChange?: (zoom: number) => void;
  snap?: SnapConfig;
  selectionMode?: 'single' | 'multi';
  onItemChange?: (item: TimelineItem<TData>, trackId: string) => void;
  onItemSelect?: (items: TimelineItem<TData>[]) => void;
  renderItem: (props: RenderItemProps<TData>) => React.ReactNode;
  renderTrackHeader?: (track: TrackConfig<TData>) => React.ReactNode;
  darkMode?: boolean;
  headerWidth?: number;
  rulerHeight?: number;
  className?: string;
  style?: React.CSSProperties;
}

export interface TimelineHandle {
  play(): void;
  pause(): void;
  stop(): void;
  seek(time: number): void;
  getSelectedItems(): TimelineItem[];
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 1000;
export const DEFAULT_ZOOM = 50;
export const DEFAULT_HEADER_WIDTH = 200;
export const DEFAULT_RULER_HEIGHT = 32;
export const DEFAULT_TRACK_HEIGHT = 48;
