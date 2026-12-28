import { weekCircles, weekCirclesText } from './weekCircles';

// A local time of 2026; months from 1.
const at = (month: number, day: number, hour = 12, minute = 0) => new Date(2026, month - 1, day, hour, minute).toISOString();
const tried = (phraseId: string, when: string, durationMs?: number) =>
  durationMs === undefined ? { phraseId, at: when } : { phraseId, at: when, durationMs };

describe('the circles of この7日間の成長 (spec 183)', () => {
  test('a circle for each of the last 7 days, the oldest first and today last, under the initial of its weekday (spec 183)', () => {
    // Wednesday 1 July 2026: the last 7 days are Thursday 25 June to today.
    const circles = weekCircles([], new Date(2026, 6, 1, 9));
    expect(circles.map((c) => c.weekday)).toEqual(['木', '金', '土', '日', '月', '火', '水']);
    expect(circles.map((c) => c.today)).toEqual([false, false, false, false, false, false, true]);
    // Sunday 5 July: the week of circles ends on Sunday.
    expect(weekCircles([], new Date(2026, 6, 5, 23, 59)).map((c) => c.weekday)).toEqual(['月', '火', '水', '木', '金', '土', '日']);
  });

  test('a day with a try is practised, whatever its result or time; a try before the 7 days or after today is not counted (spec 183)', () => {
    const now = new Date(2026, 6, 1, 9);
    const attempts = [
      tried('old', at(6, 24, 23, 59), 10_000),
      tried('a', at(6, 25, 0, 0), 20_000),
      // A try saved before R-31 has no time: the day is still practised.
      tried('b', at(6, 27)),
      tried('c', at(7, 1, 8), 40_000),
      tried('tomorrow', at(7, 2, 0, 0), 50_000),
    ];
    expect(weekCircles(attempts, now).map((c) => c.practised)).toEqual([true, false, true, false, false, false, true]);
  });

  test('VoiceOver reads the week in one sentence: the days practised by name, today as 今日, and how many; with none, no loss is said (spec 183)', () => {
    const now = new Date(2026, 6, 1, 9);
    expect(weekCirclesText(weekCircles([tried('a', at(6, 25)), tried('b', at(6, 27)), tried('c', at(7, 1, 8))], now))).toBe(
      'この7日間は木曜、土曜、今日の3日練習しました',
    );
    // Today not practised yet: today is not named, and nothing says it was missed.
    expect(weekCirclesText(weekCircles([tried('a', at(6, 30))], now))).toBe('この7日間は火曜の1日練習しました');
    const none = weekCirclesText(weekCircles([], now));
    expect(none).toBe('この7日間の練習はこれからです');
    expect(none).not.toMatch(/0日|できなかった|休み|途切れ/);
  });
});
