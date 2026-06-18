import { useCallback } from 'react';
import { useTimelineState, useTimelineDispatch } from '../context/TimelineContext';

export function useTimeline() {
  const state = useTimelineState();
  const dispatch = useTimelineDispatch();

  const play = useCallback(() => dispatch({ type: 'PLAY' }), [dispatch]);
  const pause = useCallback(() => dispatch({ type: 'PAUSE' }), [dispatch]);
  const stop = useCallback(() => dispatch({ type: 'STOP' }), [dispatch]);
  const seek = useCallback(
    (time: number) => dispatch({ type: 'SET_TIME', payload: time }),
    [dispatch],
  );

  return { ...state, play, pause, stop, seek, dispatch };
}
