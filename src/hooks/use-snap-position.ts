import { animate, type MotionValue, type Transition } from 'motion/react';
import { useRef } from 'react';

import type { SheetSnapPoint } from '../types';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect';
import { useStableCallback } from './use-stable-callback';

type SnapTarget = {
  snapIndex?: number;
  settled: boolean;
};

export function useSnapPosition({
  y,
  snapPoints,
  animationOptions,
  isOpen,
}: {
  y: MotionValue<number>;
  snapPoints: SheetSnapPoint[];
  animationOptions: Transition;
  isOpen: boolean;
}) {
  const targetRef = useRef<SnapTarget | undefined>(undefined);

  const syncPosition = useStableCallback(() => {
    const target = targetRef.current;
    if (!isOpen || !target?.settled) return;
    if (target.snapIndex === undefined || target.snapIndex === 0) return;

    const point = snapPoints[target.snapIndex];
    if (point && y.get() !== point.snapValueY) {
      y.set(point.snapValueY);
    }
  });

  useIsomorphicLayoutEffect(() => {
    syncPosition();
  }, [snapPoints, syncPosition]);

  const release = useStableCallback(() => {
    targetRef.current = undefined;
  });

  const moveTo = useStableCallback(
    (targetY: number, snapIndex?: number, onComplete?: () => void) => {
      const target: SnapTarget = { snapIndex, settled: false };
      targetRef.current = target;

      return animate(y, targetY, {
        ...animationOptions,
        onComplete: () => {
          // A drag or a newer movement may have replaced this target.
          if (targetRef.current !== target) return;

          target.settled = true;
          syncPosition();
          onComplete?.();
        },
      });
    }
  );

  return { moveTo, release };
}
