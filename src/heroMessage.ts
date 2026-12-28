import { dayNumber } from './dashboard';
import type { AttemptResult } from './storage/types';

// The quiet line at the top of home (spec 173, #730). It follows yesterday, not today: practising today does not change
// it, so it stays the same all day and changes at local midnight.
// - first: no try before today (a new install, or only today's tries)
// - back: tries before, none yesterday (back after a break): おかえり, never a reproach
// - missed: yesterday at least half the tries were 言えなかった: encouragement
// - streak: yesterday and the day before were practised: small praise with the number of days
// - steady: yesterday was practised, the day before was not, and most of it was said
export type HeroKind = 'first' | 'back' | 'missed' | 'streak' | 'steady';

export type HeroMessage = { kind: HeroKind; text: string };

// Three lines a kind; the day picks one, so the line changes from day to day. No greeting of the hour (spec 130 keeps
// おはよう and the like off home), no exclamation mark, no score: a quiet word, not a push.
export const HERO_LINES: Record<HeroKind, readonly ((days: number) => string)[]> = {
  first: [
    () => '今日も少し、口に出そう。',
    () => 'はじめの一言から、ゆっくりいこう。',
    () => '声に出すと、ことばは近くなる。',
  ],
  back: [
    () => 'おかえりなさい。今日は一問だけでも。',
    () => 'おかえりなさい。続きはここから。',
    () => 'おかえりなさい。また少しずつ。',
  ],
  missed: [
    () => '言えなかった文は、次に言える文です。',
    () => '昨日の練習は、ちゃんと力になっています。',
    () => 'むずかしい文ほど、口に出す意味があります。',
  ],
  streak: [
    (days) => `${days}日続いています。今日も少しだけ。`,
    (days) => `${days}日続けて、口に出しています。`,
    (days) => `${days}日続いています。いいペースです。`,
  ],
  steady: [
    () => '昨日も口に出せました。今日も少し。',
    () => '昨日の続きから、いきましょう。',
    () => '今日も少し、口に出そう。',
  ],
};

export function heroMessage(attempts: { result: AttemptResult; at: string }[], now: Date): HeroMessage {
  const today = dayNumber(now);
  const yesterday = today - 1;
  const days = new Set<number>();
  let triedYesterday = 0;
  let missedYesterday = 0;
  for (const a of attempts) {
    const n = dayNumber(new Date(a.at));
    if (n >= today) continue;
    days.add(n);
    if (n === yesterday) {
      triedYesterday++;
      if (a.result === 'ng') missedYesterday++;
    }
  }
  // The run of practised days that ends yesterday.
  let run = 0;
  for (let n = yesterday; days.has(n); n--) run++;
  const kind: HeroKind =
    days.size === 0 ? 'first' : triedYesterday === 0 ? 'back' : missedYesterday * 2 >= triedYesterday ? 'missed' : run >= 2 ? 'streak' : 'steady';
  const lines = HERO_LINES[kind];
  // `today` can be negative only before 1970; the double modulo keeps the index in range anyway.
  return { kind, text: lines[((today % lines.length) + lines.length) % lines.length](run) };
}
