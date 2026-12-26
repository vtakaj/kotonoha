import { useRef, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

// Spec 150 (#610): one short line of encouragement after 言えなかった. The lines are those of the issue, as written.
export const ENCOURAGEMENTS = [
  'いいよ、その調子。詰まるのが練習だよ',
  '大丈夫、また出てくるからね',
  '間違えた分だけ、覚えやすくなるよ',
  '6割言えたら十分だよ',
  '口を動かした時点で前進だよ',
  '最初は言えないのが普通だよ',
  'のびしろ、見つけたね',
  '次はきっと口から出るよ',
  '恥ずかしくないよ、ここは練習室だよ',
  '言えなかったのは、覚えるチャンスだよ',
  'どんどん間違えていこう',
  'その一言が、次の一言目になるよ',
] as const;

// A line at random, never `previous`. `random` gives a number from 0 up to, not including, 1.
export function pickEncouragement(previous: string | null, random: () => number = Math.random): string {
  const pool = ENCOURAGEMENTS.filter((line) => line !== previous);
  return pool[Math.floor(random() * pool.length)];
}

// The line to show. It stands on the screen that comes next and stays until the screen goes on again, so it takes no
// press and no time.
export function useEncouragement() {
  const [line, setLine] = useState<string | null>(null);
  // Kept when the line is cleared, so the next line is not the one shown last, even with a 言えた between.
  const last = useRef<string | null>(null);
  // Called each time a screen goes on, with whether the mark was 言えなかった.
  const goOn = (missed: boolean) => {
    if (!missed) return setLine(null);
    const next = pickEncouragement(last.current);
    last.current = next;
    setLine(next);
    // The live region of EncouragementLine is Android only. On iOS the line is queued, so it cuts off nothing being read.
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibilityWithOptions(next, { queue: true });
  };
  return { line, goOn };
}
