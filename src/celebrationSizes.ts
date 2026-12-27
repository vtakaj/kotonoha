// Spec 167 (#698): how large the praise at the end of a practice is. Every end with a saved mark gets at least the light
// one (a mark that pops in); finishing today's amount adds a burst of fireworks; a milestone of spec 149 a larger mark
// and two bursts. Spec 169 (#709): the mark is drawn (`PraiseMark`), no longer the 🎉 emoji; the sizes stay.
export type CelebrationSize = 'light' | 'today' | 'milestone';

// `icon` the size of the mark (a square, in points), `sparks` the pieces of one burst, `waves` the bursts, `reach` how far a dot flies.
export const CELEBRATIONS: Record<CelebrationSize, { icon: number; sparks: number; waves: number; reach: number }> = {
  light: { icon: 44, sparks: 0, waves: 0, reach: 0 },
  today: { icon: 56, sparks: 12, waves: 1, reach: 80 },
  milestone: { icon: 72, sparks: 16, waves: 2, reach: 110 },
};

// The mark grows past its size and settles (POP_MS); the first burst starts SPARK_START_MS in, a second one WAVE_GAP_MS
// later, and each lasts SPARK_MS. The longest, a milestone, is over in 1.75 seconds.
export const POP_MS = 500;
export const SPARK_START_MS = 200;
export const WAVE_GAP_MS = 450;
export const SPARK_MS = 1100;
export const celebrationMs = (size: CelebrationSize) => {
  const { waves } = CELEBRATIONS[size];
  return waves === 0 ? POP_MS : Math.max(POP_MS, SPARK_START_MS + (waves - 1) * WAVE_GAP_MS + SPARK_MS);
};

// What a practice ends with: nothing with no saved mark, a milestone first, then today's amount finished, else light.
export const celebrationOf = ({ practised, todayDone, milestone }: { practised: number; todayDone: boolean; milestone: boolean }): CelebrationSize | null =>
  practised === 0 ? null : milestone ? 'milestone' : todayDone ? 'today' : 'light';
