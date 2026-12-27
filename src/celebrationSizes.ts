// Spec 167 (#698): how large the praise at the end of a practice is. Every end with a saved mark gets at least the light
// one (a mark that pops in); finishing today's amount adds a burst of fireworks; a milestone of spec 149 a larger mark
// and two bursts. Spec 169 (#709): the mark is drawn (`PraiseMark`), no longer the 🎉 emoji; the sizes stay.
// Spec 171 (#717): the end screen shows the leaf character (`LeafBuddy`) in place of the mark; it hops, waves and blinks,
// more at each size. Home keeps the still mark of spec 169.
export type CelebrationSize = 'light' | 'today' | 'milestone';

// `icon` the size of the character (a square, in points), `sparks` the pieces of one burst, `waves` the bursts, `reach`
// how far a piece flies, `hops` how many times the character hops, `lift` how high (a share of `icon`), `hands` how many
// times it waves its hand.
export const CELEBRATIONS: Record<
  CelebrationSize,
  { icon: number; sparks: number; waves: number; reach: number; hops: number; lift: number; hands: number }
> = {
  light: { icon: 72, sparks: 0, waves: 0, reach: 0, hops: 1, lift: 0.12, hands: 0 },
  today: { icon: 104, sparks: 12, waves: 1, reach: 100, hops: 2, lift: 0.16, hands: 2 },
  milestone: { icon: 148, sparks: 16, waves: 2, reach: 150, hops: 3, lift: 0.22, hands: 3 },
};

// The character grows past its size and settles (POP_MS), then hops (HOP_MS a hop) and waves (HAND_MS a wave), and blinks
// once BLINK_AT_MS in (BLINK_MS long). The first burst starts SPARK_START_MS in, a second one WAVE_GAP_MS later, and each
// lasts SPARK_MS. The longest, a milestone, is over in 1.75 seconds; nothing moves after that.
export const POP_MS = 400;
export const HOP_MS = 380;
export const HAND_MS = 320;
export const BLINK_AT_MS = 520;
export const BLINK_MS = 140;
export const SPARK_START_MS = 200;
export const WAVE_GAP_MS = 450;
export const SPARK_MS = 1100;
export const celebrationMs = (size: CelebrationSize) => {
  const { waves, hops, hands } = CELEBRATIONS[size];
  return Math.max(
    POP_MS + hops * HOP_MS,
    POP_MS + hands * HAND_MS,
    BLINK_AT_MS + BLINK_MS,
    waves === 0 ? 0 : SPARK_START_MS + (waves - 1) * WAVE_GAP_MS + SPARK_MS,
  );
};

// What a practice ends with: nothing with no saved mark, a milestone first, then today's amount finished, else light.
export const celebrationOf = ({ practised, todayDone, milestone }: { practised: number; todayDone: boolean; milestone: boolean }): CelebrationSize | null =>
  practised === 0 ? null : milestone ? 'milestone' : todayDone ? 'today' : 'light';
