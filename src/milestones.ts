import { dayNumber } from './dashboard';
import { daysThisWeek } from './studyTime';

// Spec 149 (#608): the milestones that make the end of a practice bigger. Each is reached in one practice only.
export type Milestone = 'first' | 'phrases' | 'week';

export const MILESTONE_PHRASES = 100;
export const MILESTONE_WEEK_DAYS = 5;

// One short line each, under 「今日の分は終わり」 on the end screen.
export const MILESTONE_LINES: Record<Milestone, string> = {
  first: 'はじめて、今日の分が終わった',
  phrases: `口に出したフレーズが${MILESTONE_PHRASES}になった`,
  week: `今週${MILESTONE_WEEK_DAYS}日目`,
};

// `before`: the tries saved before this practice. `said`: the phrases whose mark this practice saved. `todayDone`: this
// practice finished today's amount. The first completion is that of the first day with a try (nothing records a
// completion, so an earlier day cannot be told done or not). The phrases are counted each once, as 口に出したフレーズ
// is; the days of this week as 今週○日 (spec 147), from Monday. When two are reached together, the first wins.
export function milestoneOf({
  before,
  said,
  todayDone,
  now,
}: {
  before: { phraseId: string; at: string }[];
  said: string[];
  todayDone: boolean;
  now: Date;
}): Milestone | null {
  if (said.length === 0) return null;
  const today = dayNumber(now);
  if (todayDone && before.every((a) => dayNumber(new Date(a.at)) >= today)) return 'first';
  const phrasesBefore = new Set(before.map((a) => a.phraseId));
  const phrasesAfter = new Set([...phrasesBefore, ...said]);
  if (phrasesBefore.size < MILESTONE_PHRASES && phrasesAfter.size >= MILESTONE_PHRASES) return 'phrases';
  const after = [...before, ...said.map((phraseId) => ({ phraseId, at: now.toISOString() }))];
  if (daysThisWeek(before, now) < MILESTONE_WEEK_DAYS && daysThisWeek(after, now) === MILESTONE_WEEK_DAYS) return 'week';
  return null;
}
