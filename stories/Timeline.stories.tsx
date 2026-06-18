import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Timeline } from '../src/components/Timeline/Timeline';
import type { TrackConfig, RenderItemProps } from '../src/types';

interface ClipData {
  label: string;
  opacity: number;
  scale: number;
}

const tracks: TrackConfig<ClipData>[] = [
  {
    id: 'video',
    label: 'Video',
    height: 56,
    items: [
      {
        id: 'v1',
        start: 0,
        end: 8,
        color: '#2b6cb0',
        data: { label: 'Intro', opacity: 1, scale: 1 },
        keyframes: [
          { time: 0, value: { opacity: 0, scale: 0.8 }, easing: 'ease-out' },
          { time: 1.5, value: { opacity: 1, scale: 1 } },
          { time: 7, value: { opacity: 1, scale: 1 }, easing: 'ease-in' },
          { time: 8, value: { opacity: 0, scale: 0.8 } },
        ],
      },
      {
        id: 'v2',
        start: 9,
        end: 20,
        color: '#2d6a4f',
        data: { label: 'Main Scene', opacity: 1, scale: 1 },
        keyframes: [
          { time: 9, value: { opacity: 0 }, easing: 'linear' },
          { time: 10, value: { opacity: 1 } },
          { time: 19, value: { opacity: 1 }, easing: 'linear' },
          { time: 20, value: { opacity: 0 } },
        ],
      },
      {
        id: 'v3',
        start: 22,
        end: 30,
        color: '#744210',
        data: { label: 'Credits', opacity: 1, scale: 1 },
      },
    ],
  },
  {
    id: 'audio',
    label: 'Music',
    height: 44,
    items: [
      {
        id: 'a1',
        start: 0,
        end: 15,
        color: '#553c9a',
        data: { label: 'Ambient Track', opacity: 1, scale: 1 },
        keyframes: [
          { time: 0, value: { opacity: 0 }, easing: 'ease-in' },
          { time: 2, value: { opacity: 1 } },
          { time: 13, value: { opacity: 1 }, easing: 'ease-out' },
          { time: 15, value: { opacity: 0 } },
        ],
      },
      {
        id: 'a2',
        start: 16,
        end: 30,
        color: '#702459',
        data: { label: 'Theme', opacity: 1, scale: 1 },
      },
    ],
  },
  {
    id: 'effects',
    label: 'Effects',
    height: 40,
    items: [
      {
        id: 'fx1',
        start: 1,
        end: 3,
        color: '#744210',
        data: { label: 'Fade In', opacity: 1, scale: 1 },
        keyframes: [
          { time: 1, value: { opacity: 0 }, easing: 'ease-in-out' },
          { time: 3, value: { opacity: 1 } },
        ],
      },
      {
        id: 'fx2',
        start: 14,
        end: 16,
        color: '#276749',
        data: { label: 'Dissolve', opacity: 1, scale: 1 },
        keyframes: [
          { time: 14, value: { opacity: 1 }, easing: 'ease-in-out' },
          { time: 16, value: { opacity: 0 } },
        ],
      },
      {
        id: 'fx3',
        start: 20,
        end: 22,
        color: '#276749',
        data: { label: 'Cross Fade', opacity: 1, scale: 1 },
      },
    ],
  },
  {
    id: 'locked-track',
    label: 'Locked',
    height: 40,
    locked: true,
    items: [
      {
        id: 'lt1',
        start: 5,
        end: 25,
        color: '#4a5568',
        data: { label: 'Reference (locked)', opacity: 1, scale: 1 },
      },
    ],
  },
];

function renderItem({ item, isSelected, tweenedValues }: RenderItemProps<ClipData>) {
  const opacity = tweenedValues.opacity ?? item.data.opacity;
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        overflow: 'hidden',
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: '#fff',
          opacity: isSelected ? 1 : 0.85,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          flex: 1,
        }}
      >
        {item.data.label}
      </span>
      {item.keyframes && item.keyframes.length > 0 && (
        <div
          style={{
            width: 28,
            height: 6,
            borderRadius: 3,
            background: `rgba(255,200,100,${opacity.toFixed(2)})`,
            flexShrink: 0,
            transition: 'background 0.1s',
          }}
          title={`opacity: ${opacity.toFixed(2)}`}
        />
      )}
    </div>
  );
}

const meta: Meta<typeof Timeline> = {
  title: 'Components/Timeline',
  component: Timeline as React.ComponentType,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div style={{ padding: 24, background: '#1c2127', minHeight: '100vh' }}>
      <Timeline
        tracks={tracks}
        duration={30}
        zoom={50}
        renderItem={renderItem as (props: RenderItemProps<unknown>) => React.ReactNode}
        style={{ height: 400 }}
      />
    </div>
  ),
};

export const WithSnap: Story = {
  name: 'With 1-second snap',
  render: () => (
    <div style={{ padding: 24, background: '#1c2127', minHeight: '100vh' }}>
      <Timeline
        tracks={tracks}
        duration={30}
        zoom={50}
        snap={{ enabled: true, interval: 1 }}
        renderItem={renderItem as (props: RenderItemProps<unknown>) => React.ReactNode}
        style={{ height: 400 }}
      />
    </div>
  ),
};

export const ZoomedIn: Story = {
  name: 'Zoomed In (200px/s)',
  render: () => (
    <div style={{ padding: 24, background: '#1c2127', minHeight: '100vh' }}>
      <Timeline
        tracks={tracks}
        duration={30}
        zoom={200}
        renderItem={renderItem as (props: RenderItemProps<unknown>) => React.ReactNode}
        style={{ height: 400 }}
      />
    </div>
  ),
};

export const LongDuration: Story = {
  name: 'Long Duration (10 min)',
  render: () => {
    const longTracks: TrackConfig<ClipData>[] = [
      {
        id: 'v',
        label: 'Video',
        items: Array.from({ length: 12 }, (_, i) => ({
          id: `lv${i}`,
          start: i * 50,
          end: i * 50 + 40,
          color: `hsl(${210 + i * 15}, 60%, 40%)`,
          data: { label: `Clip ${i + 1}`, opacity: 1, scale: 1 },
        })),
      },
      {
        id: 'a',
        label: 'Audio',
        items: Array.from({ length: 6 }, (_, i) => ({
          id: `la${i}`,
          start: i * 100,
          end: i * 100 + 90,
          color: '#553c9a',
          data: { label: `Music ${i + 1}`, opacity: 1, scale: 1 },
        })),
      },
    ];
    return (
      <div style={{ padding: 24, background: '#1c2127', minHeight: '100vh' }}>
        <Timeline
          tracks={longTracks}
          duration={600}
          zoom={8}
          renderItem={renderItem as (props: RenderItemProps<unknown>) => React.ReactNode}
          style={{ height: 300 }}
        />
      </div>
    );
  },
};
