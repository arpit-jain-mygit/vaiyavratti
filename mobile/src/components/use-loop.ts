// A value that runs from 0 to 1 again and again, for slow background movement.
// Stays at 0 when the person has turned animations off on their phone.
import { useEffect } from 'react';
import { Easing, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';

// backAndForth: 0 to 1 and back to 0, with a soft turn. Otherwise it jumps back to 0.
export function useLoop(duration: number, { delay = 0, backAndForth = false } = {}) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    const easing = backAndForth ? Easing.inOut(Easing.sin) : Easing.linear;
    progress.set(withDelay(delay, withRepeat(withTiming(1, { duration, easing }), -1, backAndForth)));
  }, [reduced, progress, duration, delay, backAndForth]);
  return progress;
}
