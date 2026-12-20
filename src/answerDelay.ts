// The more often a phrase has been said, the sooner its answer flows in (spec 077). The setting is the longest time.
export function answerDelayFor(settingMs: number, saidCount: number): number {
  const cap = saidCount >= 6 ? 2000 : saidCount >= 4 ? 3000 : saidCount >= 2 ? 5000 : Infinity;
  return Math.min(settingMs, cap);
}
