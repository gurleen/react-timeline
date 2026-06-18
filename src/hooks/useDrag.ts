import { useCallback, useRef } from 'react';
import React from 'react';

export interface DragState {
  startX: number;
  startY: number;
  deltaX: number;
  deltaY: number;
}

export interface UseDragOptions {
  onDragStart?: (e: PointerEvent, state: DragState) => void;
  onDragMove?: (e: PointerEvent, state: DragState) => void;
  onDragEnd?: (e: PointerEvent, state: DragState) => void;
  threshold?: number;
}

export function useDrag(options: UseDragOptions): {
  onPointerDown: (e: React.PointerEvent) => void;
} {
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    started: boolean;
    pointerId: number;
    element: Element;
  } | null>(null);

  const handlePointerMove = useCallback((e: PointerEvent) => {
    const drag = dragStateRef.current;
    if (!drag) return;

    const deltaX = e.clientX - drag.startX;
    const deltaY = e.clientY - drag.startY;
    const threshold = optionsRef.current.threshold ?? 4;

    if (!drag.started && Math.sqrt(deltaX * deltaX + deltaY * deltaY) < threshold) return;

    if (!drag.started) {
      drag.started = true;
      optionsRef.current.onDragStart?.(e, { startX: drag.startX, startY: drag.startY, deltaX, deltaY });
    }

    optionsRef.current.onDragMove?.(e, { startX: drag.startX, startY: drag.startY, deltaX, deltaY });
  }, []);

  const handlePointerUp = useCallback((e: PointerEvent) => {
    const drag = dragStateRef.current;
    if (!drag) return;

    document.removeEventListener('pointermove', handlePointerMove);
    document.removeEventListener('pointerup', handlePointerUp);

    try {
      drag.element.releasePointerCapture(drag.pointerId);
    } catch {
      // Element may have been removed
    }

    if (drag.started) {
      const deltaX = e.clientX - drag.startX;
      const deltaY = e.clientY - drag.startY;
      optionsRef.current.onDragEnd?.(e, { startX: drag.startX, startY: drag.startY, deltaX, deltaY });
    }

    dragStateRef.current = null;
  }, [handlePointerMove]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    e.stopPropagation();
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      started: false,
      pointerId: e.pointerId,
      element: e.currentTarget,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // May fail in some environments
    }

    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerup', handlePointerUp);
  }, [handlePointerMove, handlePointerUp]);

  return { onPointerDown };
}
