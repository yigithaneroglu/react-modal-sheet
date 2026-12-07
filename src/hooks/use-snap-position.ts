import { animate, type MotionValue, type Transition } from 'motion/react';
import { useRef } from 'react';

import type { SheetSnapPoint } from '../types';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect';
import { useStableCallback } from './use-stable-callback';

type Options = {
  y: MotionValue<number>;
  snapPoints: SheetSnapPoint[];
  animationOptions: Transition;
  isOpen: boolean;
};

export function useSnapPosition({
  y,
  snapPoints,
  animationOptions,
  isOpen,
}: Options) {
  const settledSnap = useRef<number | undefined>(undefined);

  const syncPosition = useStableCallback(() => {
    if (!isOpen || settledSnap.current === undefined) return;

    const point = snapPoints[settledSnap.current];
    if (point) y.set(point.snapValueY);
  });

  useIsomorphicLayoutEffect(() => {
    syncPosition();
  }, [snapPoints, syncPosition]);

  const release = useStableCallback(() => {
    settledSnap.current = undefined;
    y.stop();
  });

  const moveTo = useStableCallback(
    (destination: number | SheetSnapPoint, onComplete?: () => void) => {
      release();

      const point = typeof destination === 'number' ? undefined : destination;
      const targetY =
        typeof destination === 'number' ? destination : destination.snapValueY;

      return animate(y, targetY, {
        ...animationOptions,
        onComplete: () => {
          settledSnap.current = point?.snapIndex;
          syncPosition();
          onComplete?.();
        },
      });
    }
  );

  return { moveTo, release };
}
