import type { HintName } from './storage';

// Spec 153 (#631): what a first use is told, one line at a time, over the thing it is about. There is no screen of its
// own and no tour: practice goes on whether it is read or not.
export const PRACTICE_LINES = ['日本語を見て、英語を声に出そう', '間違えても大丈夫'] as const;
export const SAID_BUBBLE = '噛んでも小さな声でも、言えたら「言えた」でOK';
export type TileHint = Extract<HintName, `tile-${string}`>;
export const TILE_LINES: Record<TileHint, string> = {
  'tile-patterns': '場面で型をしぼって、その型を練習します',
  'tile-say': '場面の質問に、自分の言葉で答えます',
  'tile-continue': '文の出だしに続けて、自分の言葉で言います',
  'tile-challenge': '日本語を見て、3秒で出だしを言います',
};
