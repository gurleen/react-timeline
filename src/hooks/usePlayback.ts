import { useEffect, useRef } from 'react';

interface UsePlaybackOptions {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onTimeChange: (time: number) => void;
  onStop: () => void;
}

export function usePlayback({
  isPlaying,
  currentTime,
  duration,
  onTimeChange,
  onStop,
}: UsePlaybackOptions): void {
  const rafIdRef = useRef<number>(0);
  const lastTimestampRef = useRef<number>(0);
  const currentTimeRef = useRef<number>(currentTime);

  // Keep the ref in sync with the prop on every render
  currentTimeRef.current = currentTime;

  useEffect(() => {
    if (!isPlaying) {
      cancelAnimationFrame(rafIdRef.current);
      lastTimestampRef.current = 0;
      return;
    }

    let firstFrame = true;

    function tick(timestamp: number) {
      if (firstFrame) {
        firstFrame = false;
        lastTimestampRef.current = timestamp;
        rafIdRef.current = requestAnimationFrame(tick);
        return;
      }

      const delta = (timestamp - lastTimestampRef.current) / 1000;
      lastTimestampRef.current = timestamp;

      const newTime = currentTimeRef.current + delta;

      if (newTime >= duration) {
        onStop();
        return;
      }

      onTimeChange(newTime);
      rafIdRef.current = requestAnimationFrame(tick);
    }

    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafIdRef.current);
      lastTimestampRef.current = 0;
    };
  }, [isPlaying, duration, onTimeChange, onStop]);
}
