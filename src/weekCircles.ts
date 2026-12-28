import { eachOfLastSevenDays } from './studyTime';

// Spec 183 (#730): この7日間の成長 on home has a circle for each of the last 7 days (R-31: today and the six local days
// before it), the oldest first and today last, each under the initial of its weekday. A day with a try is practised.
// A day with none is only not practised: nothing marks it as missed.
export type WeekCircle = { weekday: string; practised: boolean; today: boolean };

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export function weekCircles(attempts: { phraseId: string; at: string; durationMs?: number }[], now: Date): WeekCircle[] {
  const days = eachOfLastSevenDays(attempts, now);
  return days.map((d, i) => ({
    weekday: WEEKDAYS[(now.getDay() + 1 + i) % 7],
    practised: d.tries > 0,
    today: i === days.length - 1,
  }));
}

// What VoiceOver reads for the circles, one sentence: the days practised by name (today as 今日), and how many.
export function weekCirclesText(circles: WeekCircle[]): string {
  const days = circles.filter((c) => c.practised).map((c) => (c.today ? '今日' : `${c.weekday}曜`));
  if (days.length === 0) return 'この7日間の練習はこれからです';
  return `この7日間は${days.join('、')}の${days.length}日練習しました`;
}
