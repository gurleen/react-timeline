# @react-timeline/core

A generic, playable NLE-style timeline React component — like Adobe Premiere, but for anything. Built with [Palantir Blueprint](https://blueprintjs.com/) styling and full TypeScript support.

![version](https://img.shields.io/badge/version-0.1.0-blue) ![license](https://img.shields.io/badge/license-MIT-green)

---

## Features

- **Multiple tracks** — horizontal rows, each with independently configurable height
- **Generic items** — you supply the render function; the library handles layout, drag, resize, and selection
- **Keyframe tweening** — animate any numeric property with 6 built-in easing types
- **Transport controls** — play/pause/stop with RAF-based playback
- **Click-to-seek & scrub** — interact with the ruler to jump anywhere
- **Drag to move & resize** — pointer-event drag with optional snap-to-grid
- **Zoom** — rescale the timeline from 1 px/s to 1000 px/s
- **Imperative API** — `ref`-based `play()`, `pause()`, `stop()`, `seek()`
- **Controlled or uncontrolled** — fits both patterns

---

## Installation

```bash
# bun
bun add @react-timeline/core @blueprintjs/core @blueprintjs/icons react react-dom

# npm
npm install @react-timeline/core @blueprintjs/core @blueprintjs/icons react react-dom
```

**Peer dependencies:** `react >=18`, `react-dom >=18`, `@blueprintjs/core >=5`, `@blueprintjs/icons >=5`

---

## Required CSS

Import these in your app's entry point (order matters):

```ts
import '@blueprintjs/core/lib/css/blueprint.css';
import '@blueprintjs/icons/lib/css/blueprint-icons.css';
import '@react-timeline/core/dist/index.css';
```

---

## Quick Start

```tsx
import { Timeline } from '@react-timeline/core';
import type { TrackConfig, RenderItemProps } from '@react-timeline/core';

interface Clip {
  label: string;
}

const tracks: TrackConfig<Clip>[] = [
  {
    id: 'video',
    label: 'Video',
    items: [
      { id: 'v1', start: 0, end: 10, data: { label: 'Intro' }, color: '#2b6cb0' },
      { id: 'v2', start: 12, end: 25, data: { label: 'Main' }, color: '#2d6a4f' },
    ],
  },
  {
    id: 'audio',
    label: 'Audio',
    items: [
      { id: 'a1', start: 0, end: 30, data: { label: 'Background Music' }, color: '#553c9a' },
    ],
  },
];

function renderItem({ item }: RenderItemProps<Clip>) {
  return (
    <span style={{ fontSize: 11, color: '#fff', padding: '0 4px' }}>
      {item.data.label}
    </span>
  );
}

export default function App() {
  return (
    <Timeline
      tracks={tracks}
      duration={30}
      zoom={50}
      renderItem={renderItem}
      style={{ height: 300 }}
    />
  );
}
```

---

## Core Concepts

### Tracks

A **track** (`TrackConfig`) is a horizontal row. You provide an array of tracks to `<Timeline>`. Each track has an `id`, a `label`, an array of `items`, and optional `height`, `locked`, and `hidden` flags.

### Items

An **item** (`TimelineItem`) is a clip on a track. It has a `start` and `end` time in seconds, a `data` payload of any type you choose, and optionally a `color` and `keyframes` array.

### `renderItem`

The `renderItem` prop is how you control what's drawn inside each clip. It receives an object with the item, track, selection state, current playback time, and interpolated tween values. The library handles positioning, drag, resize, and selection — you only describe what the clip looks like.

### Tweening

Items can carry a `keyframes` array that animates numeric properties in `data` over time. The library interpolates between keyframes and passes the result to `renderItem` as `tweenedValues`.

---

## Props Reference

### `TimelineProps<TData>`

| Prop | Type | Default | Description |
|---|---|---|---|
| `tracks` | `TrackConfig<TData>[]` | — | **Required.** Array of track definitions |
| `duration` | `number` | — | **Required.** Total timeline length in seconds |
| `renderItem` | `(props: RenderItemProps<TData>) => ReactNode` | — | **Required.** Render function for each clip |
| `currentTime` | `number` | — | Controlled playback position (seconds) |
| `defaultCurrentTime` | `number` | `0` | Initial position when uncontrolled |
| `onTimeChange` | `(time: number) => void` | — | Called on every frame during playback or seek |
| `isPlaying` | `boolean` | — | Controlled play state |
| `onPlayingChange` | `(playing: boolean) => void` | — | Called when play state changes |
| `zoom` | `number` | `50` | Pixels per second |
| `onZoomChange` | `(zoom: number) => void` | — | Called when user changes zoom |
| `snap` | `SnapConfig` | disabled | Snap drag/resize to a time grid |
| `selectionMode` | `'single' \| 'multi'` | `'single'` | Click vs Shift/Ctrl-click selection |
| `onItemChange` | `(item, trackId) => void` | — | Called after a drag-move or resize |
| `onItemSelect` | `(items) => void` | — | Called when selection changes |
| `renderTrackHeader` | `(track) => ReactNode` | — | Custom left-panel renderer per track |
| `darkMode` | `boolean` | `false` | Adds `.bp6-dark` to the root element |
| `headerWidth` | `number` | `200` | Width of the left track-header panel (px) |
| `rulerHeight` | `number` | `32` | Height of the time ruler (px) |
| `className` | `string` | — | Additional CSS class on the root element |
| `style` | `CSSProperties` | — | Inline styles on the root element |

---

## `TrackConfig<TData>`

| Field | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | — | Unique identifier |
| `label` | `string` | — | Displayed in the track header |
| `items` | `TimelineItem<TData>[]` | — | Clips on this track |
| `height` | `number` | `48` | Row height in pixels |
| `locked` | `boolean` | `false` | Prevents drag/resize on all items |
| `hidden` | `boolean` | `false` | Hides the entire row |

---

## `TimelineItem<TData>`

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique identifier |
| `start` | `number` | Start time in seconds |
| `end` | `number` | End time in seconds |
| `data` | `TData` | Your payload — passed through to `renderItem` |
| `keyframes` | `Keyframe[]` | Optional animation keyframes |
| `color` | `string` | Background color of the clip (CSS color) |

---

## Tweening & Keyframes

Add a `keyframes` array to any item to animate numeric properties over time. During playback, the interpolated values are passed to `renderItem` as `tweenedValues`.

```tsx
interface MyClip {
  label: string;
  opacity: number;
  scale: number;
}

const item: TimelineItem<MyClip> = {
  id: 'clip1',
  start: 0,
  end: 10,
  data: { label: 'Fade In', opacity: 1, scale: 1 },
  keyframes: [
    { time: 0,  value: { opacity: 0, scale: 0.8 }, easing: 'ease-out' },
    { time: 2,  value: { opacity: 1, scale: 1 } },
    { time: 9,  value: { opacity: 1, scale: 1 }, easing: 'ease-in' },
    { time: 10, value: { opacity: 0, scale: 0.8 } },
  ],
};

function renderItem({ item, tweenedValues }: RenderItemProps<MyClip>) {
  const opacity = tweenedValues.opacity ?? item.data.opacity;
  const scale  = tweenedValues.scale  ?? item.data.scale;
  return (
    <div style={{ opacity, transform: `scale(${scale})` }}>
      {item.data.label}
    </div>
  );
}
```

### `Keyframe` shape

```ts
interface Keyframe {
  time: number;          // absolute time in seconds
  value: Partial<TData>; // only numeric fields are interpolated
  easing?: EasingType;   // easing from this keyframe to the next
}
```

### Easing types

| Value | Curve |
|---|---|
| `'linear'` | Constant rate |
| `'ease-in'` | Slow start |
| `'ease-out'` | Slow end |
| `'ease-in-out'` | Slow start and end |
| `'step-start'` | Jump to end value immediately |
| `'step-end'` | Hold start value, jump at end |

Keyframe diamonds are rendered on the timeline at each keyframe's position.

---

## Imperative API (`TimelineHandle`)

Control playback from outside via a `ref`:

```tsx
import { useRef } from 'react';
import { Timeline, TimelineHandle } from '@react-timeline/core';

function MyEditor() {
  const timelineRef = useRef<TimelineHandle>(null);

  return (
    <>
      <button onClick={() => timelineRef.current?.play()}>Play</button>
      <button onClick={() => timelineRef.current?.seek(15)}>Jump to 0:15</button>
      <Timeline ref={timelineRef} tracks={tracks} duration={60} renderItem={renderItem} />
    </>
  );
}
```

| Method | Description |
|---|---|
| `play()` | Start playback |
| `pause()` | Pause at current time |
| `stop()` | Stop and reset to 0 |
| `seek(time)` | Jump to a specific time in seconds |
| `getSelectedItems()` | Returns the currently selected `TimelineItem[]` |

---

## Standalone Hooks

### `useTween`

Use keyframe interpolation independently of the timeline component:

```tsx
import { useTween } from '@react-timeline/core';

function MyAnimatedBox({ keyframes, currentTime }) {
  const { opacity, scale } = useTween(keyframes, currentTime);
  return <div style={{ opacity, transform: `scale(${scale ?? 1})` }} />;
}
```

### `useTimeline`

Access the timeline's internal state from any child component (must be rendered inside `<Timeline>`):

```tsx
import { useTimeline } from '@react-timeline/core';

function NowPlaying() {
  const { currentTime, isPlaying, seek } = useTimeline();
  return <span onClick={() => seek(0)}>{isPlaying ? '▶' : '⏸'} {currentTime.toFixed(2)}s</span>;
}
```

---

## Snap to Grid

```tsx
<Timeline
  snap={{ enabled: true, interval: 1 }}  // snap to every 1 second
  tracks={tracks}
  duration={60}
  renderItem={renderItem}
/>
```

Common intervals: `1/30` (30 fps), `1/24` (24 fps), `0.5` (half-second), `1` (1 second).

---

## Controlled vs Uncontrolled

**Uncontrolled** (library manages state internally):
```tsx
<Timeline
  defaultCurrentTime={0}
  onTimeChange={t => console.log(t)}
  ...
/>
```

**Controlled** (you own the time state):
```tsx
const [time, setTime] = useState(0);
const [playing, setPlaying] = useState(false);

<Timeline
  currentTime={time}
  onTimeChange={setTime}
  isPlaying={playing}
  onPlayingChange={setPlaying}
  ...
/>
```

---

## Development

```bash
bun install         # install dependencies
bun test            # run unit tests (easing, tween, time utilities)
bun run typecheck   # TypeScript check
bun run storybook   # Storybook dev server at localhost:6006
bun run build       # build dist/
```

---

## License

MIT © [YOUR NAME]
