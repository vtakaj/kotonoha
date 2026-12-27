import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// Spec 167 (#698): the system setting Reduce Motion (iOS) or Remove animations (Android), followed while it changes;
// null until it is known.
export function useReduceMotion(): boolean | null {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then(
      (value) => {
        if (live) setOn(value);
      },
      () => {
        if (live) setOn(false);
      },
    );
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => setOn(value));
    return () => {
      live = false;
      subscription.remove();
    };
  }, []);
  return on;
}
